import ParamsJson from '../../../CommonFuncs/params.json' with {type: 'json'};
import { groupBySingleColumn } from '../../../../../db.js';

const StartFunc = async ({ inColumnName }) => {
    return await groupBySingleColumn(ParamsJson.TableName, inColumnName);
};

export { StartFunc };
