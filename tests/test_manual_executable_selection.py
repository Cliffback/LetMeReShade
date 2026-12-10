"""Tests for manually selected Steam executable paths."""

import asyncio
import os
from unittest.mock import MagicMock

import pytest

import main
from main import Plugin


def run(coro):
    return asyncio.run(coro)


# --- manage_game_reshade validation ---


class TestManageGameReShadeSelectedExecutable:
    @pytest.mark.parametrize('action', ['install', 'uninstall'])
    def test_non_exe_path_is_rejected(self, action, tmp_path, monkeypatch):
        not_an_exe = tmp_path / 'game.txt'
        not_an_exe.write_text('nope')
        run_mock = MagicMock()
        monkeypatch.setattr(main.subprocess, 'run', run_mock)

        result = run(Plugin().manage_game_reshade('123', action, 'dxgi', '', str(not_an_exe)))

        assert result['status'] == 'error'
        assert str(not_an_exe) in result['message']
        assert not run_mock.called

    @pytest.mark.parametrize('action', ['install', 'uninstall'])
    def test_missing_exe_path_is_rejected(self, action, tmp_path, monkeypatch):
        missing_exe = tmp_path / 'missing.exe'
        run_mock = MagicMock()
        monkeypatch.setattr(main.subprocess, 'run', run_mock)

        result = run(Plugin().manage_game_reshade('123', action, 'dxgi', '', str(missing_exe)))

        assert result['status'] == 'error'
        assert str(missing_exe) in result['message']
        assert not run_mock.called


# --- get_steam_game_path ---


class TestGetSteamGamePath:
    def test_returns_detected_game_path(self, monkeypatch):
        monkeypatch.setattr(Plugin, '_find_game_path', lambda self, appid: f'/games/{appid}/Game')

        result = run(Plugin().get_steam_game_path('123'))

        assert result == {'status': 'success', 'path': '/games/123/Game'}

    def test_falls_back_to_steam_common_when_detection_fails(self, monkeypatch):
        def boom(self, appid):
            raise ValueError(f'Steam library file not found for {appid}')

        monkeypatch.setattr(Plugin, '_find_game_path', boom)

        result = run(Plugin().get_steam_game_path('123'))

        assert result['status'] == 'success'
        assert result['path'] == os.path.expanduser('~/.local/share/Steam/steamapps/common')
