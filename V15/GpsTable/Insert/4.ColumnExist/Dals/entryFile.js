import { StartFunc as StartFuncFromInsertToFile } from '../KFs/insertToFile.js';

let postDefaultFunc = async ({LocalCoumnDateTime,LocalCoumnTreeName,LocalCoumnLatitude,LocalCoumnLongitude,LocalCoumnUserName,LocalCoumnpk}) => {
    let LocalFromLowDb = await StartFuncFromInsertToFile({LocalCoumnDateTime,LocalCoumnTreeName,LocalCoumnLatitude,LocalCoumnLongitude,LocalCoumnUserName,LocalCoumnpk});

    return LocalFromLowDb;
};

export {
    postDefaultFunc
};