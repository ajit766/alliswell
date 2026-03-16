import {
    postDefaultFunc as postDefaultFuncFromDal
} from '../Dals/entryFile.js';

let postDefaultFunc = async ({LocalCoumnusername,LocalCoumnpassword,LocalCoumnname,LocalCoumndate,LocalCoumnplantNo,LocalCoumnlat,LocalCoumnlng}) => {
    let LocalFromDal = await postDefaultFuncFromDal({LocalCoumnusername,LocalCoumnpassword,LocalCoumnname,LocalCoumndate,LocalCoumnplantNo,LocalCoumnlat,LocalCoumnlng});

    return LocalFromDal;
};

export {
    postDefaultFunc
};