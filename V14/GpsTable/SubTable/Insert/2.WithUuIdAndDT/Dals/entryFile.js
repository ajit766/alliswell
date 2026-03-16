import { StartFunc as StartFuncFromInsertToFile } from '../KFs/insertToFile.js';

let postDefaultFunc = async ({ inRowIndex, inKeyName, inRequestBody }) => {
    let LocalFromLowDb = await StartFuncFromInsertToFile({ inRowIndex, inKeyName, inRequestBody });

    if (LocalFromLowDb.KTF === false) {
        return LocalFromLowDb;
    };

    return LocalFromLowDb;
};

export {
    postDefaultFunc
};