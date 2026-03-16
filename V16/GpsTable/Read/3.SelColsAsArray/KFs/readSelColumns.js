import ParamsJson from '../../../CommonFuncs/params.json' with {type: 'json'};
import { readColumnsAsArray } from '../../../../../db.js';

const StartFunc = async ({ inRequestBody }) => {
    return await readColumnsAsArray(ParamsJson.TableName, inRequestBody);
};

export { StartFunc };
