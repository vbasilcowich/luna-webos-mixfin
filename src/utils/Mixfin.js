// MPL-2.0. Shared by the webOS interface, embedded player and fallback.
export const webOSClient = 'Mixfin for webOS';
const project = 'vbasilcowich/luna-webos-mixfin';
const repo = 'https://github.com/' + project;
export const links = {
    repo,
    issues: repo + '/issues',
    notices: repo + '/blob/experimental/webos-playback/NOTICE.txt',
    privacy: repo + '/blob/experimental/webos-playback/PRIVACY.md',
    releases: 'https://api.github.com/repos/' + project + '/releases'
};

export function origins(locale) {
    return /^es(?:-|$)/i.test(locale)
        ? 'Mixfin es un fork independiente de Litefin con integraciones visuales de Moonfin.'
        : 'Mixfin is an independent fork of Litefin with visual integrations from Moonfin.';
}

export function legalLabels(locale) {
    return /^es(?:-|$)/i.test(locale)
        ? { title: 'Licencias y privacidad', notices: 'Licencias y avisos', privacy: 'Privacidad' }
        : { title: 'Licenses and privacy', notices: 'Licenses and notices', privacy: 'Privacy' };
}
