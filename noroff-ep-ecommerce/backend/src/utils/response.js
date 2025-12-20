function successResponse(resultMessage, extraData = {}, statusCode = 200) {
    return {
        status: 'success',
        statuscode: statusCode,
        data: {
            result: resultMessage,
            ...extraData,
        },
    };
}

function errorResponse(resultMessage, statusCode = 500, extraData = {}) {
    return {
        status: 'error',
        statuscode: statusCode,
        data: {
            result: resultMessage,
            ...extraData,
        },
    };
}

module.exports = {
    successResponse,
    errorResponse,
};
