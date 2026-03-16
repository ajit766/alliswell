import ParamsJson from '../../../CommonFuncs/params.json' with {type: 'json'};
import { insertSchemaOnly } from '../../../../../db.js';

const StartFunc = async ({ inRequestBody }) => {
    return await insertSchemaOnly(ParamsJson.TableName, inRequestBody || {});
};

export { StartFunc };
