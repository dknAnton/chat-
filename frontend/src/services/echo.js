import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

window.Pusher = Pusher;

const appKey = import.meta.env.VITE_REVERB_APP_KEY;
const wsHost = import.meta.env.VITE_REVERB_HOST;
const wsPort = import.meta.env.VITE_REVERB_PORT;
const scheme = import.meta.env.VITE_REVERB_SCHEME ?? 'https';

// Если ключ или хост не заданы, не падаем — просто отключаем realtime и выводим предупреждение.
if (!appKey || !wsHost) {
    console.warn(
        '[Reverb] VITE_REVERB_APP_KEY или VITE_REVERB_HOST не заданы. Realtime отключён.'
    );
}

export const echo = appKey && wsHost
    ? new Echo({
        broadcaster: 'reverb',
        key: appKey,
        wsHost,
        wsPort,
        wssPort: wsPort,
        forceTLS: scheme === 'https',
        enabledTransports: ['ws', 'wss'],
    })
    : null;
