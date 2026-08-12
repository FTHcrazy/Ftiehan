export function throttle<T extends (...args: any[]) => any>(fn: T, wait = 150) {
	let last = 0;
	let timeout: number | null = null;
	return function(this: any, ...args: any[]) {
		const now = Date.now();
		const remaining = wait - (now - last);
		if (remaining <= 0) {
			if (timeout) {
				clearTimeout(timeout);
				timeout = null;
			}
			last = now;
			fn.apply(this, args);
		} else if (!timeout) {
			timeout = window.setTimeout(() => {
				last = Date.now();
				timeout = null;
				fn.apply(this, args);
			}, remaining);
		}
	} as (...args: Parameters<T>) => ReturnType<T>;
}

