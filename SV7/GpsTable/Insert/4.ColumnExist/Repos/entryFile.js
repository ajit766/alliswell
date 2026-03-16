import {
    postDefaultFunc as postDefaultFuncFromDal
} from '../Dals/entryFile.js';

let postDefaultFunc = async ({LocalCoumnDateTime,LocalCoumnTreeName,LocalCoumnLatitude,LocalCoumnLongitude,LocalCoumnUserName,LocalCoumnpk}) => {
    let LocalFromDal = await postDefaultFuncFromDal({LocalCoumnDateTime,LocalCoumnTreeName,LocalCoumnLatitude,LocalCoumnLongitude,LocalCoumnUserName,LocalCoumnpk});

    return LocalFromDal;
};

export {
    postDefaultFunc
};