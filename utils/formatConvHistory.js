export function formatConvHistory(message) {
    return message.map((message, i) => {
        if (i % 2 === 0) {
            return `User: ${message}`
        } else {
            return `Assistant: ${message}`
        }
    })
}