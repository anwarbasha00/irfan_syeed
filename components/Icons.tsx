const base = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
export const MusicIcon = () => (<svg {...base}><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></svg>);
export const MuteIcon = () => (<svg {...base}><path d="M11 5 6 9H2v6h4l5 4zM23 9l-6 6M17 9l6 6" /></svg>);
export const ResetIcon = () => (<svg {...base}><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" /></svg>);
export const CloseIcon = () => (<svg {...base}><path d="M18 6 6 18M6 6l12 12" /></svg>);
export const PrevIcon = () => (<svg {...base}><path d="m15 18-6-6 6-6" /></svg>);
export const NextIcon = () => (<svg {...base}><path d="m9 18 6-6-6-6" /></svg>);
