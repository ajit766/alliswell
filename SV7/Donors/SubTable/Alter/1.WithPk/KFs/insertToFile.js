import ParamsJson from '../../../../CommonFuncs/params.json' with {type: 'json'};
import { subTableAlter } from '../../../../../../db.js';

const StartFunc = async ({ inPk, inBody, inRowPk, inKeyName }) => {
    return await subTableAlter(ParamsJson.TableName, inRowPk, inKeyName, inPk, inBody);
};

export { StartFunc };
