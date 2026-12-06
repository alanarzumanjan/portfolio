export async function uploadError(res, fallback) {
    const text = await res.text();
    return new Error(text && text.length < 200 && !text.startsWith("{") ? text.replace(/^"|"$/g, "") : fallback);
}
