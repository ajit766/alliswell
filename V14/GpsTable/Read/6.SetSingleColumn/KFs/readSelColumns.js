import ParamsJson from '../../../CommonFuncs/params.json' with {type: 'json'};
import { readSetSingleColumn } from '../../../../../db.js';

const StartFunc = async ({ inColumnName }) => {
    return await readSetSingleColumn(ParamsJson.TableName, inColumnName);
};

export { StartFunc };
