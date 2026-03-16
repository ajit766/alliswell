import { StartFunc as StartFuncFromInsertToFile } from '../KFs/insertToFile.js';

let postDefaultFunc = async ({ inBody, inPk, inRowPk, inKeyName }) => {
    let LocalFromLowDb = await StartFuncFromInsertToFile({ inBody, inPk, inRowPk, inKeyName });

    if (LocalFromLowDb.KTF === false) {
        return LocalFromLowDb;
    };

    return LocalFromLowDb;
};

export {
    postDefaultFunc
};