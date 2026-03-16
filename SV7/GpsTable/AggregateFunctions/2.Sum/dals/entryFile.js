import { StartFunc as StartFuncFromReadFromFile } from '../KFs/readFromFile.js';

let GetFunc = async () => {
    return await StartFuncFromReadFromFile();
};

export { GetFunc };
