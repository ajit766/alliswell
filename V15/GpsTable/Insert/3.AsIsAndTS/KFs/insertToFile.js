import ParamsJson from '../../../CommonFuncs/params.json' with {type: 'json'};
import { insertOneWithTS } from '../../../../../db.js';

const StartFunc = async ({ inRequestBody }) => {
    return await insertOneWithTS(ParamsJson.TableName, inRequestBody);
};

export { StartFunc };
