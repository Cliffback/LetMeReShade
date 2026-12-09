// Named backend states for the visual tests. Each scenario is the base
// state with some callables overridden. Keys are the main.py method names
// the frontend calls through callable().

import type { Fixture, FixtureResponse } from './types';

type Responses = Record<string, FixtureResponse>;

export const pending = { $pending: true } as const;
export const fails = (message: string) => ({ $throw: message });

export const shaderPackages = [
  {
    id: 'reshade_shaders',
    name: 'ReShade Community Shaders',
    description: 'Official ReShade community shader collection',
    file: 'reshade_shaders.tar.gz',
    size_mb: '~15MB',
    enabled: true,
  },
  {
    id: 'sweetfx_shaders',
    name: 'SweetFX Shaders',
    description: 'Popular SweetFX shader effects collection',
    file: 'sweetfx_shaders.tar.gz',
    size_mb: '~8MB',
    enabled: true,
  },
  {
    id: 'martymc_shaders',
    name: "MartyMcFly's RT Shaders",
    description: 'High-quality ray tracing and lighting effects',
    file: 'martymc_shaders.tar.gz',
    size_mb: '~12MB',
    enabled: true,
  },
  {
    id: 'astrayfx_shaders',
    name: 'AstrayFX Shaders',
    description: 'Performance-focused shader collection',
    file: 'astrayfx_shaders.tar.gz',
    size_mb: '~5MB',
    enabled: true,
  },
  {
    id: 'prod80_shaders',
    name: "Prod80's Shaders",
    description: 'Professional color grading and enhancement shaders',
    file: 'prod80_shaders.tar.gz',
    size_mb: '~6MB',
    enabled: true,
  },
];

export const steamGames = [
  { appid: '1091500', name: 'Cyberpunk 2077' },
  { appid: '1245620', name: 'ELDEN RING' },
  { appid: '292030', name: 'The Witcher 3: Wild Hunt' },
  { appid: '489830', name: 'The Elder Scrolls V: Skyrim Special Edition' },
];

const gameDir = '/home/deck/.local/share/Steam/steamapps/common/Cyberpunk 2077';

export const steamDetection = {
  status: 'success',
  recommended_method: 'steam_logs',
  steam_logs_result: {
    status: 'success',
    method: 'steam_logs',
    executable_path: `${gameDir}/bin/x64/Cyberpunk2077.exe`,
    directory_path: `${gameDir}/bin/x64`,
    filename: 'Cyberpunk2077.exe',
  },
  enhanced_detection_result: {
    status: 'success',
    executable_path: `${gameDir}/bin/x64/Cyberpunk2077.exe`,
    all_executables: [
      {
        path: `${gameDir}/bin/x64/Cyberpunk2077.exe`,
        directory_path: `${gameDir}/bin/x64`,
        filename: 'Cyberpunk2077.exe',
        relative_path: 'bin/x64',
        score: 142,
      },
      {
        path: `${gameDir}/REDprelauncher.exe`,
        directory_path: gameDir,
        filename: 'REDprelauncher.exe',
        relative_path: 'Main directory',
        score: 37,
      },
    ],
    scan_summary: {
      total_files_scanned: 1873,
      windows_executables: 4,
      main_windows_executables: 2,
      so_files: 0,
      sh_files: 0,
      linux_indicators_found: 0,
    },
  },
};

export const steamLinuxDetection = {
  status: 'success',
  recommended_method: 'enhanced_detection',
  enhanced_detection_result: {
    status: 'linux_game_detected',
    is_linux_game: true,
    linux_confidence: 'high',
    linux_reasons: ['Found .so libraries', 'Found launcher shell script'],
    scan_summary: {
      total_files_scanned: 412,
      windows_executables: 0,
      main_windows_executables: 0,
      so_files: 23,
      sh_files: 2,
      linux_indicators_found: 3,
    },
  },
};

export const nonSteamGames = [
  {
    name: 'Battle.net',
    exe: '"/home/deck/Games/battlenet/drive_c/Program Files (x86)/Battle.net/Battle.net.exe"',
    start_dir:
      '/home/deck/Games/battlenet/drive_c/Program Files (x86)/Battle.net',
    appid: '3141592653',
  },
  {
    name: 'Celeste',
    exe: '/home/deck/Games/Celeste/Celeste.exe',
    start_dir: '/home/deck/Games/Celeste',
    appid: '2718281828',
  },
];

export const nonSteamDetection = {
  status: 'success',
  recommended_method: 'non_steam_detection',
  non_steam_detection_result: {
    status: 'success',
    executable_path: '/home/deck/Games/Celeste/Celeste.exe',
    all_executables: [
      {
        path: '/home/deck/Games/Celeste/Celeste.exe',
        directory_path: '/home/deck/Games/Celeste',
        filename: 'Celeste.exe',
        relative_path: 'Main directory',
        score: 98,
      },
    ],
  },
};

export const heroicGames = [
  {
    name: 'Hades',
    path: '/home/deck/Games/Heroic/Hades',
    app_id: 'Min',
    config_file: '/home/deck/.config/heroic/GamesConfig/Min.json',
    config_key: 'Min',
  },
  {
    name: 'Control Ultimate Edition',
    path: '/home/deck/Games/Heroic/Control',
    app_id: 'Calluna',
  },
];

export const heroicDetection = {
  status: 'success',
  recommended_method: 'heroic_enhanced_detection',
  heroic_enhanced_detection_result: {
    status: 'success',
    executable_path: '/home/deck/Games/Heroic/Hades/x64/Hades.exe',
    all_executables: [
      {
        path: '/home/deck/Games/Heroic/Hades/x64/Hades.exe',
        directory_path: '/home/deck/Games/Heroic/Hades/x64',
        filename: 'Hades.exe',
        relative_path: 'x64',
        score: 120,
      },
      {
        path: '/home/deck/Games/Heroic/Hades/x86/Hades.exe',
        directory_path: '/home/deck/Games/Heroic/Hades/x86',
        filename: 'Hades.exe',
        relative_path: 'x86',
        score: 64,
      },
    ],
  },
};

/** ReShade not installed, no saved preferences, games present everywhere. */
const base: Responses = {
  check_reshade_path: { exists: false, is_addon: false },
  detect_steam_deck_model: { status: 'success', model: 'OLED', is_oled: true },
  has_shader_preferences: { status: 'success', has_preferences: false },
  load_shader_preferences: { status: 'success', selected_shaders: [] },
  load_autohdr_preference: { status: 'success', autohdr_enabled: false },
  load_installed_configuration: { status: 'success', config: null },
  get_available_shaders: {
    status: 'success',
    shaders: shaderPackages,
    total_count: shaderPackages.length,
  },
  list_installed_games: { status: 'success', games: steamGames },
  find_game_executable_path: steamDetection,
  list_non_steam_games: { status: 'success', games: nonSteamGames },
  find_non_steam_game_executable_path: nonSteamDetection,
  find_heroic_games: { status: 'success', games: heroicGames },
  find_heroic_game_executable_path: heroicDetection,
  log_error: null,
};

const installed: Responses = {
  check_reshade_path: {
    exists: true,
    is_addon: false,
    version_info: { version: '6.8.0', addon: false },
  },
  has_shader_preferences: {
    status: 'success',
    has_preferences: true,
    shader_count: 3,
  },
  load_shader_preferences: {
    status: 'success',
    selected_shaders: ['reshade_shaders', 'sweetfx_shaders', 'prod80_shaders'],
  },
  load_installed_configuration: {
    status: 'success',
    config: {
      with_addon: false,
      version: '6.8.0',
      with_autohdr: false,
      selected_shaders: [
        'prod80_shaders',
        'reshade_shaders',
        'sweetfx_shaders',
      ],
    },
  },
};

const longExe =
  '/home/deck/.local/share/Steam/steamapps/common/TrailsThroughDaybreak2/Binaries/Win64/Shipping/TrailsThroughDaybreakII-Win64-Shipping-Release.exe';

const define = (...layers: Responses[]): Fixture => ({
  responses: Object.assign({}, base, ...layers),
});

export const scenarios = {
  notInstalled: define(),
  loading: define({
    check_reshade_path: pending,
    list_installed_games: pending,
    list_non_steam_games: pending,
    find_heroic_games: pending,
  }),
  installed: define(installed),
  installedWithAddon: define(installed, {
    check_reshade_path: {
      exists: true,
      is_addon: true,
      version_info: { version: '6.8.0', addon: true },
    },
    load_autohdr_preference: { status: 'success', autohdr_enabled: true },
    load_installed_configuration: {
      status: 'success',
      config: {
        with_addon: true,
        version: '6.8.0',
        with_autohdr: true,
        selected_shaders: [
          'prod80_shaders',
          'reshade_shaders',
          'sweetfx_shaders',
        ],
      },
    },
  }),
  installedLcd: define(installed, {
    detect_steam_deck_model: {
      status: 'success',
      model: 'LCD',
      is_oled: false,
    },
  }),
  emptyLibraries: define({
    list_installed_games: { status: 'success', games: [] },
    list_non_steam_games: { status: 'success', games: [] },
    find_heroic_games: { status: 'success', games: [] },
  }),
  backendErrors: define({
    list_non_steam_games: {
      status: 'error',
      message: 'Could not read shortcuts.vdf: permission denied',
    },
    find_heroic_games: fails('Heroic config directory is unreadable'),
  }),
  longNames: define(installed, {
    list_installed_games: {
      status: 'success',
      games: [
        {
          appid: '1',
          name: 'The Legend of Heroes: Trails through Daybreak II – Deluxe Digital Edition with Season Pass',
        },
      ],
    },
    find_game_executable_path: {
      status: 'success',
      recommended_method: 'enhanced_detection',
      steam_logs_result: { status: 'not_found' },
      enhanced_detection_result: {
        ...steamDetection.enhanced_detection_result,
        executable_path: longExe,
        all_executables: [
          {
            path: longExe,
            directory_path: '',
            filename: 'TrailsThroughDaybreakII-Win64-Shipping-Release.exe',
            relative_path: 'Binaries/Win64/Shipping/Some/Deeply/Nested/Folder',
            score: 88,
          },
        ],
      },
    },
  }),
  linuxGame: define(installed, {
    find_game_executable_path: steamLinuxDetection,
  }),
  shadersFailToLoad: define({
    get_available_shaders: {
      status: 'error',
      message: 'Shader packages directory is missing',
    },
  }),
} satisfies Record<string, Fixture>;

export type ScenarioName = keyof typeof scenarios;
