"""Tests for patched-game discovery, verification, and caching in main.py."""

import asyncio
import json
import os
import sys
from pathlib import Path
from types import SimpleNamespace

import pytest

import main


def write_marker(directory: Path, dll='dxgi', arch='64', exe='', header='LetMeReShade'):
    """Create a ReShade_README.txt marker with the given data."""
    directory.mkdir(parents=True, exist_ok=True)
    lines = [
        'ReShade for Some Game',
        '------------------------------------',
        f'Installed with {header} plugin for Steam',
        '',
        f'DLL Override: {dll}',
        f'Architecture: {arch}-bit',
    ]
    if exe:
        lines.append(f'Exact Executable: {exe}')
    marker = directory / 'ReShade_README.txt'
    marker.write_text('\n'.join(lines) + '\n', encoding='utf-8')
    return marker


@pytest.fixture
def plugin(tmp_path, monkeypatch):
    """Build a Plugin whose main_path lives inside tmp_path."""
    home = tmp_path / 'home'
    home.mkdir()
    monkeypatch.setenv('HOME', str(home))
    decky = sys.modules['decky']
    monkeypatch.setattr(decky, 'HOME', str(home))
    monkeypatch.setattr(decky, 'DECKY_PLUGIN_DIR', str(tmp_path / 'plugin'))

    instance = main.Plugin()
    assert str(tmp_path) in instance.main_path
    return instance


class TestParseReshadeReadme:
    def test_extracts_dll_arch_and_exe(self, tmp_path):
        marker_dir = tmp_path / 'game'
        write_marker(marker_dir, dll='d3d9', arch='32', exe='C:/game/Game.exe')

        parsed = main._parse_reshade_readme(marker_dir)

        assert parsed == {'dll': 'd3d9', 'arch': '32', 'exe': 'C:/game/Game.exe'}

    def test_exe_defaults_to_empty_when_absent(self, tmp_path):
        marker_dir = tmp_path / 'game'
        write_marker(marker_dir)

        parsed = main._parse_reshade_readme(marker_dir)

        assert parsed['dll'] == 'dxgi'
        assert parsed['arch'] == '64'
        assert parsed['exe'] == ''

    def test_rejects_marker_without_plugin_header(self, tmp_path):
        marker_dir = tmp_path / 'game'
        write_marker(marker_dir, header='SomeOtherTool')

        assert main._parse_reshade_readme(marker_dir) is None

    def test_rejects_missing_marker(self, tmp_path):
        assert main._parse_reshade_readme(tmp_path / 'nope') is None


class TestFindMarkerDirs:
    def test_finds_nested_marker(self, tmp_path):
        nested = tmp_path / 'game' / 'bin' / 'win64'
        write_marker(nested)

        found = main._find_marker_dirs(tmp_path / 'game', max_depth=4)

        assert nested in found

    def test_includes_marker_at_search_root(self, tmp_path):
        write_marker(tmp_path / 'game')

        found = main._find_marker_dirs(tmp_path / 'game', max_depth=2)

        assert tmp_path / 'game' in found

    def test_respects_depth_cap(self, tmp_path):
        deep = tmp_path / 'game' / 'a' / 'b' / 'c'
        write_marker(deep)

        found = main._find_marker_dirs(tmp_path / 'game', max_depth=1)

        assert found == []

    def test_does_not_follow_symlinked_directories(self, tmp_path):
        outside = tmp_path / 'outside'
        write_marker(outside)
        game = tmp_path / 'game'
        game.mkdir()
        os.symlink(outside, game / 'linked')

        found = main._find_marker_dirs(game, max_depth=4)

        assert found == []


class TestFilesOk:
    def test_broken_dll_symlink_is_not_ok(self, tmp_path):
        write_marker(tmp_path)
        os.symlink(tmp_path / 'missing-target.dll', tmp_path / 'dxgi.dll')

        assert main._files_ok(str(tmp_path), 'dxgi') is False

    def test_real_dll_is_ok(self, tmp_path):
        write_marker(tmp_path)
        (tmp_path / 'dxgi.dll').write_text('dll')

        assert main._files_ok(str(tmp_path), 'dxgi') is True

    def test_unknown_dll_accepts_any_known_dll(self, tmp_path):
        write_marker(tmp_path)
        (tmp_path / 'd3d9.dll').write_text('dll')

        assert main._files_ok(str(tmp_path), '') is True

    def test_unknown_dll_with_shaders_dir_is_ok(self, tmp_path):
        write_marker(tmp_path)
        (tmp_path / 'ReShade_shaders').mkdir()

        assert main._files_ok(str(tmp_path), '') is True


class TestVerifyPatchedEntry:
    def test_keeps_live_entry_and_refreshes_patched_at(self, plugin, tmp_path):
        marker_dir = tmp_path / 'game'
        marker = write_marker(marker_dir)
        (marker_dir / 'dxgi.dll').write_text('dll')
        entry = {'dir': str(marker_dir), 'container': str(tmp_path), 'dll': 'dxgi'}

        result = plugin._verify_patched_entry(entry)

        assert result == 'keep'
        assert entry['available'] is True
        assert entry['files_ok'] is True
        assert entry['patched_at'] == int(marker.stat().st_mtime)

    def test_drops_entry_when_marker_dir_missing_but_container_exists(self, plugin, tmp_path):
        container = tmp_path / 'library'
        container.mkdir()
        entry = {'dir': str(container / 'gone'), 'container': str(container), 'dll': 'dxgi'}

        assert plugin._verify_patched_entry(entry) == 'drop'

    def test_marks_unavailable_when_container_is_missing(self, plugin, tmp_path):
        entry = {
            'dir': str(tmp_path / 'gone'),
            'container': str(tmp_path / 'unmounted'),
            'dll': 'dxgi',
        }

        result = plugin._verify_patched_entry(entry)

        assert result == 'unavailable'
        assert entry['available'] is False
        assert entry['files_ok'] is False

    def test_drops_entry_whose_marker_was_removed_manually(self, plugin, tmp_path):
        marker_dir = tmp_path / 'game'
        marker_dir.mkdir()
        entry = {'dir': str(marker_dir), 'container': str(tmp_path), 'dll': 'dxgi'}

        assert plugin._verify_patched_entry(entry) == 'drop'


class TestCache:
    def test_round_trip(self, plugin, tmp_path):
        entry = {'kind': 'steam', 'dir': str(tmp_path), 'container': str(tmp_path)}
        data = {'schema_version': 1, 'scanned_at': 123, 'entries': {'steam:1': entry}}

        plugin._save_patched_games_cache(data)

        assert plugin._load_patched_games_cache() == data

    def test_corrupt_json_is_treated_as_no_cache(self, plugin):
        Path(plugin.main_path, 'patched_games.json').write_text('{not json', encoding='utf-8')

        assert plugin._load_patched_games_cache() is None

    def test_schema_mismatch_is_treated_as_no_cache(self, plugin, tmp_path):
        path = Path(plugin.main_path, 'patched_games.json')
        path.write_text(
            json.dumps({'schema_version': 2, 'scanned_at': 1, 'entries': {}}),
            encoding='utf-8',
        )

        assert plugin._load_patched_games_cache() is None

    def test_non_dict_entries_are_treated_as_no_cache(self, plugin):
        path = Path(plugin.main_path, 'patched_games.json')
        path.write_text(
            json.dumps({'schema_version': 1, 'scanned_at': 1, 'entries': {'steam:1': 'nope'}}),
            encoding='utf-8',
        )

        assert plugin._load_patched_games_cache() is None

    def test_saved_file_is_world_readable(self, plugin, tmp_path):
        entry = {'kind': 'steam', 'dir': str(tmp_path), 'container': str(tmp_path)}
        plugin._save_patched_games_cache(
            {'schema_version': 1, 'scanned_at': 1, 'entries': {'steam:1': entry}}
        )

        mode = os.stat(Path(plugin.main_path, 'patched_games.json')).st_mode & 0o777
        assert mode == 0o644


class TestListPatchedGames:
    def test_recorded_entry_is_returned_without_scanning(self, plugin, tmp_path, monkeypatch):
        marker_dir = tmp_path / 'library' / 'steamapps' / 'common' / 'Game'
        write_marker(marker_dir)
        (marker_dir / 'dxgi.dll').write_text('dll')
        entry = {
            'kind': 'steam',
            'appid': '1234',
            'name': 'Game',
            'game_path': str(marker_dir),
            'dir': str(marker_dir),
            'exe': '',
            'dll': 'dxgi',
            'arch': '64',
            'container': str(marker_dir.parent),
            'patched_at': 0,
            'source': 'install',
        }
        plugin._record_patched_game('steam:1234', entry)

        def fail_scan(*_args, **_kwargs):
            raise AssertionError('scan should not run for a fresh cache')

        async def fail_heroic():
            raise AssertionError('heroic discovery should not run for a fresh cache')

        monkeypatch.setattr(plugin, '_scan_patched_games_sync', fail_scan)
        monkeypatch.setattr(plugin, 'find_heroic_games', fail_heroic)

        response = asyncio.run(plugin.list_patched_games())

        assert response['status'] == 'success'
        assert 'steam:1234' in response['entries']
        assert response['entries']['steam:1234']['dir'] == str(marker_dir)
        assert response['entries']['steam:1234']['available'] is True

    def test_drops_dead_entries_when_serving_cache(self, plugin, tmp_path):
        container = tmp_path / 'library'
        container.mkdir()
        entry = {
            'kind': 'steam',
            'appid': '9',
            'name': 'Gone',
            'game_path': str(container),
            'dir': str(container / 'Gone'),
            'exe': '',
            'dll': 'dxgi',
            'arch': '64',
            'container': str(container),
            'patched_at': 0,
            'source': 'install',
        }
        plugin._record_patched_game('steam:9', entry)

        response = asyncio.run(plugin.list_patched_games())

        assert response['status'] == 'success'
        assert 'steam:9' not in response['entries']
        assert 'steam:9' not in plugin._load_patched_games_cache()['entries']


class TestRecordingAtPatchTime:
    def seed_reshade_core(self, plugin):
        main_path = Path(plugin.main_path)
        (main_path / '.installed').write_text('', encoding='utf-8')
        latest = main_path / 'reshade' / 'latest'
        latest.mkdir(parents=True, exist_ok=True)
        (latest / 'ReShade64.dll').write_bytes(b'dll')
        (main_path / 'reshade' / 'd3dcompiler_47.dll.64').write_bytes(b'dll')

    def test_steam_install_records_entry_and_uninstall_removes_it(self, plugin, tmp_path, monkeypatch):
        library = tmp_path / 'library'
        common = library / 'steamapps' / 'common'
        game = common / 'Game'
        marker_dir = game / 'bin'
        marker_dir.mkdir(parents=True)

        assets = Path(sys.modules['decky'].DECKY_PLUGIN_DIR) / 'defaults' / 'assets'
        assets.mkdir(parents=True)
        (assets / 'reshade-game-manager.sh').write_text('', encoding='utf-8')

        monkeypatch.setattr(
            plugin,
            '_get_steam_apps',
            lambda: [
                {
                    'appid': '1234',
                    'name': 'Game',
                    'installdir': 'Game',
                    'library': str(library),
                }
            ],
        )
        monkeypatch.setattr(plugin, '_find_game_path', lambda _appid: str(game))

        def fake_run(cmd, **_kwargs):
            if cmd[2] == 'install':
                write_marker(marker_dir, dll='d3d11', arch='64', exe=str(marker_dir / 'Game.exe'))
            return SimpleNamespace(returncode=0, stdout='ok', stderr='')

        monkeypatch.setattr(main.subprocess, 'run', fake_run)

        response = asyncio.run(
            plugin.manage_game_reshade('1234', 'install', 'd3d11', '', '')
        )

        assert response['status'] == 'success'
        entry = plugin._load_patched_games_cache()['entries']['steam:1234']
        assert entry['dir'] == str(marker_dir)
        assert entry['game_path'] == str(game)
        assert entry['container'] == str(common)
        assert entry['dll'] == 'd3d11'
        assert entry['source'] == 'install'

        async def no_detection(_appid):
            return {'status': 'error', 'message': 'nope'}

        monkeypatch.setattr(plugin, 'find_game_executable_path', no_detection)
        asyncio.run(plugin.manage_game_reshade('1234', 'uninstall', 'd3d11', '', ''))

        assert 'steam:1234' not in (plugin._load_patched_games_cache()['entries'])

    def test_heroic_install_records_entry_and_uninstall_removes_it(self, plugin, tmp_path):
        self.seed_reshade_core(plugin)
        game_path = tmp_path / 'Games' / 'Heroic' / 'Hero Game'
        game_path.mkdir(parents=True)
        exe_path = game_path / 'HeroGame.exe'
        exe_path.write_bytes(b'MZ')

        response = asyncio.run(
            plugin.install_reshade_for_heroic_game(
                str(game_path), 'dxgi', str(exe_path), 'Hero Game'
            )
        )

        assert response['status'] == 'success'
        assert response['exe_dir'] == str(game_path)
        entry = plugin._load_patched_games_cache()['entries'][f'heroic:{game_path}']
        assert entry['name'] == 'Hero Game'
        assert entry['dll'] == 'dxgi'
        assert entry['kind'] == 'heroic'

        asyncio.run(plugin.uninstall_reshade_for_heroic_game(str(game_path)))

        assert f'heroic:{game_path}' not in (plugin._load_patched_games_cache()['entries'])

    def test_non_steam_install_records_appid_entry_and_skips_heroic_key(self, plugin, tmp_path):
        self.seed_reshade_core(plugin)
        game_path = tmp_path / 'Games' / 'NonSteam' / 'Indie Game'
        game_path.mkdir(parents=True)
        exe_path = game_path / 'Indie.exe'
        exe_path.write_bytes(b'MZ')

        response = asyncio.run(
            plugin.install_reshade_for_non_steam_game(
                str(game_path), 'd3d9', str(exe_path), '4242'
            )
        )

        assert response['status'] == 'success'
        entries = plugin._load_patched_games_cache()['entries']
        assert 'nonsteam:4242' in entries
        assert entries['nonsteam:4242']['kind'] == 'nonsteam'
        assert entries['nonsteam:4242']['appid'] == '4242'
        assert f'heroic:{game_path}' not in entries

        asyncio.run(plugin.uninstall_reshade_for_non_steam_game(str(game_path), '4242'))

        assert 'nonsteam:4242' not in (plugin._load_patched_games_cache()['entries'])

