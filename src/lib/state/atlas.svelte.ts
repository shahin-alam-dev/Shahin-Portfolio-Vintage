import { PROFILE } from '#lib/data/profile.js';
import type { ThemeMode } from '#lib/types.js';

const THEME_STORAGE_KEY = 'sa-atlas-theme-v3';

function updateFavicon(isDark: boolean) {
	if (typeof document === 'undefined') return;
	const el = document.getElementById('dynamic-favicon');
	if (!el) return;
	const bg = isDark ? '%2314100C' : '%23F5ECD7';
	const ring = isDark ? '%23CFA655' : '%231B4332';
	const sCol = isDark ? '%23EDE3CF' : '%231B4332';
	const href = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Ccircle cx='32' cy='32' r='28' fill='${bg}'/%3E%3Cpath d='M39.2 11.4 A22 22 0 1 1 24.8 11.4' fill='none' stroke='${ring}' stroke-width='3' stroke-linecap='round'/%3E%3Cpath d='M32 3 L26 14 L32 12 Z' fill='%23C49A45'/%3E%3Cpath d='M32 3 L38 14 L32 12 Z' fill='${ring}'/%3E%3Ctext x='32' y='42' text-anchor='middle' font-family='Georgia,serif' font-weight='700' font-size='28' fill='${sCol}'%3ES%3C/text%3E%3C/svg%3E`;
	el.setAttribute('href', href);
}

class AtlasStore {
	theme = $state<ThemeMode>('light');
	activeSectionId = $state('base-camp');
	activeIslandId = $state('frontend');
	activeProjectIdx = $state(0);
	activeExpIdx = $state(1);
	activeEndorseIdx = $state(0);
	activeYear = $state(2026);
	reducedMotion = $state(false);

	// Modals & Intro State
	preloaderDone = $state(false);
	cmdkOpen = $state(false);
	archModalProjectIdx = $state<number | null>(null);
	dispatchModalOpen = $state(false);
	resumeModalOpen = $state(false);

	// Toast & copy feedback
	toastMessage = $state('');
	toastVisible = $state(false);
	emailCopied = $state(false);

	private toastTimer: ReturnType<typeof setTimeout> | null = null;
	private copyTimer: ReturnType<typeof setTimeout> | null = null;

	init() {
		if (typeof window === 'undefined') return;
		this.reducedMotion =
			window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
		const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
		this.theme = isDark ? 'dark' : 'light';
		updateFavicon(isDark);
	}

	setTheme(mode: ThemeMode) {
		this.theme = mode;
		const isDark = mode === 'dark';
		if (typeof document !== 'undefined') {
			if (isDark) document.documentElement.setAttribute('data-theme', 'dark');
			else document.documentElement.removeAttribute('data-theme');
			try {
				localStorage.setItem(THEME_STORAGE_KEY, mode);
			} catch {
				// Ignore storage errors
			}
			updateFavicon(isDark);
		}
	}

	toggleTheme(withToast = false) {
		const next: ThemeMode = this.theme === 'dark' ? 'light' : 'dark';
		this.setTheme(next);
		if (withToast) {
			this.showToast(next === 'dark' ? 'Night Mode enabled' : 'Day Mode enabled');
		}
	}

	showToast(msg: string) {
		this.toastMessage = msg;
		this.toastVisible = true;
		if (this.toastTimer) clearTimeout(this.toastTimer);
		this.toastTimer = setTimeout(() => {
			this.toastVisible = false;
		}, 2700);
	}

	copyEmail() {
		const email = PROFILE.email;
		const markDone = () => {
			this.showToast(`Copied email: ${email}`);
			this.emailCopied = true;
			if (this.copyTimer) clearTimeout(this.copyTimer);
			this.copyTimer = setTimeout(() => {
				this.emailCopied = false;
			}, 1600);
		};

		if (navigator.clipboard?.writeText) {
			navigator.clipboard
				.writeText(email)
				.then(markDone)
				.catch(() => this.fallbackCopy(email, markDone));
		} else {
			this.fallbackCopy(email, markDone);
		}
	}

	private fallbackCopy(text: string, cb: () => void) {
		const ta = document.createElement('textarea');
		ta.value = text;
		ta.style.position = 'fixed';
		ta.style.opacity = '0';
		document.body.appendChild(ta);
		ta.select();
		try {
			document.execCommand('copy');
			cb();
		} catch {
			this.showToast('Copy failed');
		}
		document.body.removeChild(ta);
	}

	scrollToSection(id: string) {
		if (typeof document === 'undefined') return;
		const el = document.getElementById(id);
		if (el) el.scrollIntoView({ behavior: 'smooth' });
	}

	jumpToProject(idx: number) {
		this.activeProjectIdx = idx;
		this.scrollToSection('projects');
	}

	openArchModal(idx = this.activeProjectIdx) {
		this.archModalProjectIdx = idx;
	}

	closeAllModals() {
		this.cmdkOpen = false;
		this.archModalProjectIdx = null;
		this.dispatchModalOpen = false;
		this.resumeModalOpen = false;
	}
}

export const atlas = new AtlasStore();
