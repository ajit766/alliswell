import ParamsJson from '../../../CommonFuncs/params.json' with {type: 'json'};
import { insertOneNoPk } from '../../../../../db.js';

const StartFunc = async ({ inRequestBody }) => {
    return await insertOneNoPk(ParamsJson.TableName, inRequestBody);
};

export { StartFunc };
