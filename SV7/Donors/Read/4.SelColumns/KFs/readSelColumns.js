import ParamsJson from '../../../CommonFuncs/params.json' with {type: 'json'};
import { readColumns } from '../../../../../db.js';

const StartFunc = async ({ inRequestBody }) => {
    return await readColumns(ParamsJson.TableName, inRequestBody);
};

export { StartFunc };
