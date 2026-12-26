// Get current date in Indian timezone (YYYY-MM-DD)
const getIndiaDate = (date = new Date()) => {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(date);
};

// Get yesterday's date
const getPreviousDate = (dateString) => {
    const date = new Date(`${dateString}T00:00:00.000Z`);

    date.setUTCDate(date.getUTCDate() - 1);

    return date.toISOString().slice(0, 10);
};

module.exports = {
    getIndiaDate,
    getPreviousDate
};