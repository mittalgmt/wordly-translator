const TAB_ID = Math.random().toString(36).substr(2, 9);

export const tabSession = {
    get: (key) => {
        return sessionStorage.getItem(`${TAB_ID}_${key}`);
    },
    set: (key, value) => {
        sessionStorage.setItem(`${TAB_ID}_${key}`, value);
    },
    remove: (key) => {
        sessionStorage.removeItem(`${TAB_ID}_${key}`);
    },
    clear: () => {
        const keys = Object.keys(sessionStorage);
        keys.forEach(key => {
            if (key.startsWith(TAB_ID)) {
                sessionStorage.removeItem(key);
            }
        });
    }
};