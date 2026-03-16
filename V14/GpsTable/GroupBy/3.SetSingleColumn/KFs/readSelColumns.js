import ParamsJson from '../../../CommonFuncs/params.json' with {type: 'json'};
import { groupBySetSingleColumn } from '../../../../../db.js';

const StartFunc = async ({ inColumnName }) => {
    return await groupBySetSingleColumn(ParamsJson.TableName, inColumnName);
};

export { StartFunc };
