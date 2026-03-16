import ParamsJson from '../../../CommonFuncs/params.json' with {type: 'json'};
import { insertOne } from '../../../../../db.js';

const StartFunc = async ({ inRequestBody }) => {
    return await insertOne(ParamsJson.TableName, inRequestBody || {});
};

export { StartFunc };
