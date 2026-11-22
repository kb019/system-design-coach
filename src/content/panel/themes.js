// The colour themes. Each theme is a set of CSS custom properties (written without the leading
// `--`) that the panel and the toolbar popup read. This file is injected into pages with the rest of
// the panel and is also loaded by the popup, so it only depends on the extension's storage.
(() => {
  if (globalThis.CheckpointThemes) return;

  const STORAGE_KEY = 'theme';

  // The default theme. The others only list what differs from it.
  const marmalade = {
    bg: '#fffbf5',
    surface: '#ffffff',
    text: '#2b2118',
    soft: '#6b5844',
    muted: '#b3a291',
    muted2: '#9a8b7a',
    strong: '#5a3d22',
    border: '#f1e5d3',
    'field-border': '#efd3b3',
    scroll: '#ecd5b5',
    tint: '#fdeedb',
    tint2: '#fff3e4',
    tint3: '#fbe3c8',
    accent: '#e8893a',
    'accent-hover': '#d97a2c',
    'accent-dark': '#8a5320',
    'accent-text': '#b86a24',
    'accent-rgb': '232,137,58',
    'on-accent': '#ffffff',
    spin: '#f3d9b8',
    danger: '#a2452f',
    'danger-bg': '#fdecea',
    'danger-border': '#efc9bd',
    'danger-hover': '#fdf0ec',
    'shadow-rgb': '120,70,20'
  };

  const THEMES = [
    {id: 'marmalade', name: 'Marmalade', vars: marmalade},
    {
      id: 'matcha',
      name: 'Matcha',
      vars: {
        ...marmalade,
        bg: '#f8fbf6',
        text: '#1f2a1f',
        soft: '#4d6150',
        muted: '#9bb09d',
        muted2: '#86a089',
        strong: '#2f4a33',
        border: '#dfeadb',
        'field-border': '#cfe0cb',
        scroll: '#c6dcc2',
        tint: '#e6f2e1',
        tint2: '#eff7ec',
        tint3: '#d7ead1',
        accent: '#4f9d5d',
        'accent-hover': '#418a4f',
        'accent-dark': '#2f6b3b',
        'accent-text': '#3d7f49',
        'accent-rgb': '79,157,93',
        spin: '#cfe3cb',
        'shadow-rgb': '40,90,50'
      }
    },
    {
      id: 'ocean',
      name: 'Ocean',
      vars: {
        ...marmalade,
        bg: '#f6faff',
        text: '#172536',
        soft: '#4a6178',
        muted: '#94a9bf',
        muted2: '#8399ae',
        strong: '#26425e',
        border: '#dce8f5',
        'field-border': '#cadcf0',
        scroll: '#c3d7ee',
        tint: '#e3effc',
        tint2: '#edf5fd',
        tint3: '#d2e4f8',
        accent: '#3b82d6',
        'accent-hover': '#2f72c2',
        'accent-dark': '#245593',
        'accent-text': '#2d6bb8',
        'accent-rgb': '59,130,214',
        spin: '#cbdff4',
        'shadow-rgb': '30,70,130'
      }
    },
    {
      id: 'lavender',
      name: 'Lavender',
      vars: {
        ...marmalade,
        bg: '#fbf8ff',
        text: '#261d36',
        soft: '#5e4f78',
        muted: '#a99dc0',
        muted2: '#9488ad',
        strong: '#3f2f5e',
        border: '#ebe2f7',
        'field-border': '#ddd0f0',
        scroll: '#d9ccee',
        tint: '#f0e8fc',
        tint2: '#f6f1fd',
        tint3: '#e5d8f8',
        accent: '#8a63d2',
        'accent-hover': '#7a52c0',
        'accent-dark': '#5b3b9b',
        'accent-text': '#6d47b0',
        'accent-rgb': '138,99,210',
        spin: '#e2d6f5',
        'shadow-rgb': '70,40,130'
      }
    },
    {
      id: 'rose',
      name: 'Rose',
      vars: {
        ...marmalade,
        bg: '#fff8fa',
        text: '#2e1b22',
        soft: '#78505e',
        muted: '#c0a0ab',
        muted2: '#ad8d99',
        strong: '#5e2f40',
        border: '#f7e1e7',
        'field-border': '#f0d0da',
        scroll: '#eecad5',
        tint: '#fde8ee',
        tint2: '#fff0f4',
        tint3: '#fbd8e2',
        accent: '#e0527a',
        'accent-hover': '#cc436a',
        'accent-dark': '#96294b',
        'accent-text': '#b23a5f',
        'accent-rgb': '224,82,122',
        spin: '#f6d3dd',
        'shadow-rgb': '130,30,60'
      }
    },
    {
      id: 'midnight',
      name: 'Midnight',
      dark: true,
      vars: {
        bg: '#1e1a17',
        surface: '#2a2521',
        text: '#f5ece1',
        soft: '#cdbba5',
        muted: '#8d7e6e',
        muted2: '#a39382',
        strong: '#ffd9ad',
        border: '#3a332d',
        'field-border': '#4a4037',
        scroll: '#4a4037',
        tint: '#3a2f25',
        tint2: '#2f2823',
        tint3: '#4a3a2b',
        accent: '#f0963f',
        'accent-hover': '#ffa955',
        'accent-dark': '#ffc88f',
        'accent-text': '#ffb067',
        'accent-rgb': '240,150,63',
        'on-accent': '#1e1a17',
        spin: '#5a4630',
        danger: '#ff9a85',
        'danger-bg': '#3d2420',
        'danger-border': '#6b3a31',
        'danger-hover': '#4a2b26',
        'shadow-rgb': '0,0,0'
      }
    }
  ];

  const byId = id => THEMES.find(theme => theme.id === id) || THEMES[0];

  globalThis.CheckpointThemes = {
    list: THEMES,
    defaultId: THEMES[0].id,
    // Write a theme's colours onto an element (the panel's host, or the popup's root). Returns the id
    // that was applied, which is the default when `id` is not a known theme.
    apply(element, id) {
      const theme = byId(id);
      for (const [name, value] of Object.entries(theme.vars))
        element.style.setProperty('--' + name, value);
      element.style.colorScheme = theme.dark ? 'dark' : 'light';
      return theme.id;
    },
    // The saved choice, or the default when nothing was saved or storage is not available.
    async load() {
      try {
        const saved = await chrome.storage.local.get(STORAGE_KEY);
        return byId(saved[STORAGE_KEY]).id;
      } catch {
        return THEMES[0].id;
      }
    },
    async save(id) {
      try {
        await chrome.storage.local.set({[STORAGE_KEY]: byId(id).id});
      } catch {}
    },
    // Call `listener(id)` when the choice is changed from another tab or the popup.
    onChange(listener) {
      try {
        chrome.storage.onChanged.addListener((changes, area) => {
          if (area === 'local' && changes[STORAGE_KEY])
            listener(byId(changes[STORAGE_KEY].newValue).id);
        });
      } catch {}
    },
    // The little two-tone dot that shows a theme in a picker.
    swatch: theme => `linear-gradient(135deg, ${theme.vars.bg} 50%, ${theme.vars.accent} 50%)`
  };
})();
