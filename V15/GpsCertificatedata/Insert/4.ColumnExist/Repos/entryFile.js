import {
    postDefaultFunc as postDefaultFuncFromDal
} from '../Dals/entryFile.js';

let postDefaultFunc = async ({LocalCoumnName,LocalCoumnTreeNo,LocalCoumnLatitude,LocalCoumnLongitude}) => {
    let LocalFromDal = await postDefaultFuncFromDal({LocalCoumnName,LocalCoumnTreeNo,LocalCoumnLatitude,LocalCoumnLongitude});

    return LocalFromDal;
};

export {
    postDefaultFunc
};