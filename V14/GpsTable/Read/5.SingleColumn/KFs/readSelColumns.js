import ParamsJson from '../../../CommonFuncs/params.json' with {type: 'json'};
import { readSingleColumn } from '../../../../../db.js';

const StartFunc = async ({ inColumnName }) => {
    return await readSingleColumn(ParamsJson.TableName, inColumnName);
};

export { StartFunc };
