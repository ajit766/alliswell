import ParamsJson from '../../../CommonFuncs/params.json' with {type: 'json'};
import { groupBySingleColLength } from '../../../../../db.js';

const StartFunc = async ({ inColumnName }) => {
    return await groupBySingleColLength(ParamsJson.TableName, inColumnName);
};

export { StartFunc };
