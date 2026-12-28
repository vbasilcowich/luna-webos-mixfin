/**
 * ============================================================================
 * Mixfin - About Tab Modal Dialogs
 * ============================================================================
 * Modal dialog definitions, QR code layouts, and focus trap controllers for
 * the Settings About tab.
 * ============================================================================
 */

import { links, legalLabels } from '../../../utils/Mixfin.js';
import { focusManager } from '../../../ui/FocusManager.js';
import { i18n } from '../../../utils/i18n.js';
import { ABOUT_ICONS } from '../../../utils/Icons.js';
import { getDeviceSpecsData, openExternalUrl } from './AboutDeviceSpecs.js';

export { getDeviceSpecsData, openExternalUrl };

/**
 * Shared modal dialog wrapper template generator.
 * @private
 */
function renderDialogShell({
    titleSvg,
    title,
    subtitle,
    contentHtml,
    closeBtnId = 'btn-about-modal-close',
    modalClass = ''
}) {
    return `
        <div class="settings-modal about-dialog-modal ${modalClass}" role="dialog" aria-modal="true" aria-label="${title}">
            <div class="about-dialog-header">
                <h2>${titleSvg}${title}</h2>
                <p class="about-dialog-subtitle">${subtitle}</p>
            </div>
            <div class="about-dialog-content">${contentHtml}</div>
            <div class="about-dialog-actions">
                <button class="modal-action-btn focusable about-dialog-close-btn" id="${closeBtnId}" tabindex="0" data-focusable="true">
                    ${i18n.t('Close') || 'Close'}
                </button>
            </div>
        </div>
    `;
}

/**
 * Shared QR card component template generator.
 * @private
 */
function renderQrCard({ qrImg, title, desc, urlChip, btnId, navRight, navLeft, navUp, navDown, maxCardWidth }) {
    const cardStyle = maxCardWidth ? `style="max-width: ${maxCardWidth};"` : '';
    const rightAttr = navRight ? `data-nav-right="${navRight}"` : '';
    const leftAttr = navLeft ? `data-nav-left="${navLeft}"` : '';
    const upAttr = navUp ? `data-nav-up="${navUp}"` : '';
    const downAttr = navDown ? `data-nav-down="${navDown}"` : '';

    return `
        <div class="about-qr-card" ${cardStyle}>
            <div class="about-qr-image-wrap">
                <img src="${qrImg}" class="about-qr-img" alt="${title} QR Code" />
            </div>
            <span class="about-qr-title">${title}</span>
            <span class="about-qr-desc">${desc}</span>
            <span class="about-qr-url-chip">${urlChip}</span>
            <button class="btn btn-secondary btn-small focusable about-qr-btn" id="${btnId}" tabindex="0" data-focusable="true" ${rightAttr} ${leftAttr} ${upAttr} ${downAttr}>
                ${i18n.t('OpenLink') || 'Open Link'}
            </button>
        </div>
    `;
}

/**
 * Controller for rendering and handling modal dialogs within the About tab.
 */
export class AboutModals {
    /**
     * Creates an instance of AboutModals.
     * @param {HTMLElement|Function} overlayProvider Function or element for modal overlay
     */
    constructor(overlayProvider) {
        this._overlayProvider = overlayProvider;
        this._closeTimer = null;
    }

    /**
     * Resolves the current DOM overlay element.
     * @private
     * @returns {HTMLElement|null}
     */
    _getOverlay() {
        if (typeof this._overlayProvider === 'function') {
            return this._overlayProvider();
        }
        return this._overlayProvider || document.getElementById('modal-overlay');
    }

    /**
     * Closes the currently active About dialog and pops the focus trap.
     */
    closeDialog() {
        const overlay = this._getOverlay();
        if (!overlay || !overlay.classList.contains('visible')) return;

        // Disarm interactive elements to prevent focus clinging
        const actionButtons = overlay.querySelectorAll('button, [tabindex]');
        for (let i = 0; i < actionButtons.length; i++) {
            const btn = actionButtons[i];
            btn.setAttribute('tabindex', '-1');
            btn.setAttribute('disabled', 'true');
            if (typeof btn.blur === 'function') {
                btn.blur();
            }
        }

        // Hide overlay smoothly
        overlay.classList.remove('visible');
        overlay.setAttribute('aria-hidden', 'true');
        overlay.onclick = null;

        if (this._closeTimer) {
            clearTimeout(this._closeTimer);
        }

        this._closeTimer = setTimeout(() => {
            if (overlay) {
                overlay.innerHTML = '';
            }
        }, 300);

        // Pop focus trap
        focusManager.popTrap();
    }

    /**
     * Mounts, binds, and activates modal dialog trap.
     * @private
     */
    _displayModal({
        titleSvg,
        title,
        subtitle,
        contentHtml,
        closeBtnId = 'btn-about-modal-close',
        modalClass = '',
        defaultFocus,
        orientation = 'grid',
        actionBindings = []
    }) {
        const overlay = this._getOverlay();
        if (!overlay) return;

        overlay.innerHTML = renderDialogShell({ titleSvg, title, subtitle, contentHtml, closeBtnId, modalClass });
        overlay.classList.add('visible');
        overlay.setAttribute('aria-hidden', 'false');

        // Backdrop click dismiss
        overlay.onclick = (e) => {
            if (e.target === overlay) this.closeDialog();
        };

        // Close button dismiss
        const closeBtn = overlay.querySelector(`#${closeBtnId}`);
        if (closeBtn) {
            closeBtn.onclick = (e) => {
                e.stopPropagation();
                this.closeDialog();
            };
        }

        // Action button bindings
        actionBindings.forEach(({ selector, url }) => {
            const btn = overlay.querySelector(selector);
            if (btn) {
                btn.onclick = (e) => {
                    e.stopPropagation();
                    openExternalUrl(url);
                };
            }
        });

        // Activate focus trap
        focusManager.pushTrap(overlay.querySelector('.about-dialog-modal'), {
            orientation,
            defaultFocusSelector: defaultFocus
        });
    }

    /**
     * Displays the Device Specifications dialog modal.
     */
    showDeviceInformationDialog() {
        const specs = getDeviceSpecsData();

        const buildBadgeCloud = (codecs) =>
            codecs
                .map((c) => {
                    if (c.hw === null) {
                        return `<span class="about-codec-badge">${c.name} (${i18n.t('Unknown')})</span>`;
                    }
                    const statusClass = !c.hw ? 'unsupported' : !c.user ? 'disabled' : 'supported';
                    const statusLabel = !c.hw
                        ? ` (${i18n.t('Unsupported') || 'Unsupported'})`
                        : !c.user
                          ? ` (${i18n.t('Disabled') || 'Disabled'})`
                          : '';
                    return `<span class="about-codec-badge ${statusClass}">${c.name}${statusLabel}</span>`;
                })
                .join('');

        const contentHtml = `
            <div class="about-device-specs-grid">
                <div class="about-device-tile">
                    <span class="about-device-label" data-i18n="Model">${i18n.t('Model')}</span>
                    <span class="about-device-val">${specs.modelName}</span>
                </div>
                <div class="about-device-tile">
                    <span class="about-device-label" data-i18n="Platform">${i18n.t('Platform')}</span>
                    <span class="about-device-val">${specs.platform}</span>
                </div>
                <div class="about-device-tile">
                    <span class="about-device-label" data-i18n="Resolution">${i18n.t('Resolution')}</span>
                    <span class="about-device-val">${specs.resolution}</span>
                </div>
                <div class="about-device-tile">
                    <span class="about-device-label" data-i18n="HDRSupport">${i18n.t('HDRSupport')}</span>
                    <span class="about-device-val">${specs.hdr}</span>
                </div>
                <div class="about-device-tile span-2">
                    <span class="about-device-label" data-i18n="VideoCodecs">${i18n.t('VideoCodecs')}</span>
                    <div class="about-badge-cloud">${buildBadgeCloud(specs.videoCodecs)}</div>
                </div>
                <div class="about-device-tile span-2">
                    <span class="about-device-label" data-i18n="AudioCodecs">${i18n.t('AudioCodecs') || 'Audio Codecs'}</span>
                    <div class="about-badge-cloud">${buildBadgeCloud(specs.audioCodecs)}</div>
                </div>
            </div>
        `;

        this._displayModal({
            titleSvg: ABOUT_ICONS.deviceInfo,
            title: i18n.t('ViewDeviceInfo') || 'Device Specifications',
            subtitle: 'Hardware identity, display pipeline, and hardware decoding decoders.',
            contentHtml,
            closeBtnId: 'btn-device-info-done',
            defaultFocus: '#btn-device-info-done',
            orientation: 'horizontal'
        });
    }

    showGitHubDialog(initialFocus = 'repo') {
        this._showLinks(
            'GitHub · Mixfin',
            [
                ['github', i18n.t('GitHubRepo'), i18n.t('GitHubRepoDesc'), links.repo],
                ['issues', i18n.t('ReportIssue'), i18n.t('ReportIssueDesc'), links.issues]
            ],
            initialFocus === 'issues'
        );
    }

    showLegalDialog() {
        const labels = legalLabels(i18n.currentLang);
        this._showLinks(labels.title, [
            ['notices', labels.notices, 'MPL 2.0', links.notices],
            ['privacy', labels.privacy, 'Mixfin', links.privacy]
        ]);
    }

    _showLinks(title, entries, focusSecond = false) {
        const id = (index) => 'btn-' + entries[index][0] + '-open';
        const cards = entries.map(([name, label, desc, url], index) =>
            renderQrCard({
                qrImg: 'assets/qr/qr-' + name + '.png',
                title: label,
                desc,
                urlChip: url.slice(8),
                btnId: id(index),
                navLeft: index === 1 ? '#' + id(0) : '',
                navRight: index === 0 ? '#' + id(1) : '',
                navDown: '#btn-about-modal-close'
            })
        );
        this._displayModal({
            titleSvg: ABOUT_ICONS.github,
            title,
            subtitle: links.repo.slice(8),
            contentHtml: `<div class="about-qr-grid">${cards.join('')}</div>`,
            defaultFocus: '#' + id(focusSecond ? 1 : 0),
            actionBindings: entries.map((entry, index) => ({ selector: '#' + id(index), url: entry[3] }))
        });
    }

    /**
     * Teardown timer cleanup.
     */
    destroy() {
        if (this._closeTimer) {
            clearTimeout(this._closeTimer);
            this._closeTimer = null;
        }
        this._overlayProvider = null;
    }
}

export default AboutModals;
