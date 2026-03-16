import ParamsJson from '../../../CommonFuncs/params.json' with {type: 'json'};
import { groupBySum } from '../../../../../db.js';

const StartFunc = async ({ inRequestBody }) => {
    return await groupBySum(ParamsJson.TableName, inRequestBody);
};

export { StartFunc };
