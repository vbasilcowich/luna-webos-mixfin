// MPL-2.0. Extend the pinned schema, leaving the built-ins and stored selections intact.
export const palettes = [
    {
        id: 'mixfin',
        name: 'Mixfin',
        night: '081328',
        panel: '101F39',
        raised: '1F3353',
        line: '425F84',
        accent: '59DAFF',
        detail: 'AB91FF',
        radius: 16
    },
    {
        id: 'mixfin_laguna',
        name: 'Laguna',
        night: '041B1D',
        panel: '0D2A2D',
        raised: '1C4145',
        line: '406E72',
        accent: '69E7BD',
        detail: '94CAFF',
        radius: 22
    },
    {
        id: 'mixfin_cobre',
        name: 'Cobre',
        night: '1A1017',
        panel: '2C1C26',
        raised: '492B32',
        line: '845053',
        accent: 'FFB477',
        detail: 'F994B8',
        radius: 10
    }
];

export function mixfinThemes(base, parse) {
    const themes = {};
    for (const { id, name, night, panel, raised, line, accent, detail, radius } of palettes) {
        const dark = '#FF' + night;
        const key = '#FF' + accent;
        const second = '#FF' + detail;
        const tile = '#FF' + raised;
        const rule = '#FF' + line;
        themes[id] = parse({
            ...base,
            id,
            displayName: name,
            colors: {
                ...base.colors,
                background: dark,
                surface: '#FF' + panel,
                surfaceVariant: tile,
                scrim: '#C9' + night,
                accent: key,
                accentSecondary: second,
                onAccent: dark,
                buttonNormal: tile,
                buttonFocused: key,
                buttonActive: key,
                buttonDisabled: '#FF' + panel,
                onButtonFocused: dark,
                onButtonDisabled: '#FFA4ADBD',
                inputBackground: dark,
                inputFocused: tile,
                inputBorder: rule,
                inputBorderFocused: key,
                rangeTrack: rule,
                rangeProgress: key,
                rangeThumb: key,
                seekbarBuffered: '#CC' + line,
                badgeBackground: key,
                onBadge: dark,
                badgeUnplayed: key
            },
            borders: {
                ...base.borders,
                cardRadius: radius,
                chipRadius: 18,
                cardBorder: { color: '#47' + detail, width: 1 },
                chipBorder: { color: '#62' + accent, width: 1 },
                chipBackground: '#24' + detail,
                focusBorder: { color: key, width: 3 }
            },
            book: { ...base.book, background: dark, accent: key, gradientTop: tile, gradientBottom: dark }
        });
    }
    return themes;
}
