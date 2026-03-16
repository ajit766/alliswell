import { StartFunc as StartFuncFromInsertToFile } from '../KFs/insertToFile.js';

let postDefaultFunc = async ({LocalCoumnusername,LocalCoumnpassword,LocalCoumnname,LocalCoumndate,LocalCoumnplantNo,LocalCoumnlat,LocalCoumnlng}) => {
    let LocalFromLowDb = await StartFuncFromInsertToFile({LocalCoumnusername,LocalCoumnpassword,LocalCoumnname,LocalCoumndate,LocalCoumnplantNo,LocalCoumnlat,LocalCoumnlng});

    return LocalFromLowDb;
};

export {
    postDefaultFunc
};