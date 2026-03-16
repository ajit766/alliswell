import { StartFunc as StartFuncFromInsertToFile } from '../KFs/insertToFile.js';

let postDefaultFunc = async ({LocalCoumnName,LocalCoumnTreeNo,LocalCoumnLatitude,LocalCoumnLongitude}) => {
    let LocalFromLowDb = await StartFuncFromInsertToFile({LocalCoumnName,LocalCoumnTreeNo,LocalCoumnLatitude,LocalCoumnLongitude});

    return LocalFromLowDb;
};

export {
    postDefaultFunc
};