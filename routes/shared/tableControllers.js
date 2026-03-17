/**
 * tableControllers.js
 *
 * Factory function that creates Express route handlers for any MongoDB collection.
 * Each handler directly calls db.js — no intermediate Repo, DAL, or KF layers.
 *
 * Usage:
 *   const h = createHandlers('Donors', donorsConfig);
 *   router.get('/Read/AsIs', h.readAll);
 *
 * All handlers follow the KTF convention from db.js:
 *   { KTF: true,  JsonData: <data> }  → success
 *   { KTF: false, KReason: <message> } → failure
 *
 * @module routes/shared/tableControllers
 */

import * as db from '../../db.js';

/**
 * Creates all CRUD + query handler functions for a given MongoDB collection.
 *
 * @param {string} tableName - MongoDB collection name (e.g. "Donors")
 * @param {object} config    - Table config: { Columns: string[], ColumnsWithSchema: object[] }
 * @returns {object} All route handler functions for the table
 */
export function createHandlers(tableName, config) {

    // ── Read ──────────────────────────────────────────────────────────────────

    /** GET /Read/AsIs — returns all records */
    const readAll = async (req, res) => {
        const result = await db.readAll(tableName);
        if (!result.KTF) return res.status(404).send(result.KReason);
        res.status(200).json(result.JsonData);
    };

    /** GET /Read/RowDataWithPk/:id — single record by primary key */
    const readByPk = async (req, res) => {
        const result = await db.readByPk(tableName, req.params.id);
        if (!result.KTF) return res.status(404).send(result.KReason);
        res.status(200).json(result.JsonData);
    };

    /** POST /Read/SelColsAsArray — body: string[] of column names → returns array-of-arrays */
    const readColumnsAsArray = async (req, res) => {
        const result = await db.readColumnsAsArray(tableName, req.body);
        if (!result.KTF) return res.status(409).send(result.KReason);
        res.set('Content-Type', 'text/plain').send(result.JsonData);
    };

    /** POST /Read/SelColumns — body: string[] of column names → returns array-of-objects */
    const readColumns = async (req, res) => {
        const result = await db.readColumns(tableName, req.body);
        if (!result.KTF) return res.status(409).send(result.KReason);
        res.status(200).json(result.JsonData);
    };

    /** GET /Read/SingleColumn/:ColumnName — all values from one column as an array */
    const readSingleColumn = async (req, res) => {
        const result = await db.readSingleColumn(tableName, req.params.ColumnName);
        if (!result.KTF) return res.status(409).send(result.KReason);
        res.set('Content-Type', 'application/json').send(result.JsonData);
    };

    /** GET /Read/SetSingleColumn/:ColumnName — unique (deduplicated) values from one column */
    const readSetSingleColumn = async (req, res) => {
        const result = await db.readSetSingleColumn(tableName, req.params.ColumnName);
        if (!result.KTF) return res.status(409).send(result.KReason);
        res.set('Content-Type', 'application/json').send(result.JsonData);
    };

    /** GET /Read/KeyCount/:ColumnName — { value: count } map for one column */
    const readKeyCount = async (req, res) => {
        const result = await db.readKeyCount(tableName, req.params.ColumnName);
        if (!result.KTF) return res.status(409).send(result.KReason);
        res.set('Content-Type', 'application/json').send(result.JsonData);
    };

    /** GET /Read/MaxRow — record with the highest pk */
    const readMaxRow = async (req, res) => {
        const result = await db.readMaxRow(tableName);
        if (!result.KTF) return res.status(404).send(result.KReason);
        res.status(200).json(result.JsonData);
    };

    // ── Insert ────────────────────────────────────────────────────────────────

    /** POST /Insert/AsIs — insert body as-is, assigns auto-incremented pk */
    const insertAsIs = async (req, res) => {
        const result = await db.insertOne(tableName, req.body);
        if (!result.KTF) return res.status(409).send(result.KReason);
        res.set('Content-Type', 'text/plain').send(result.SuccessText);
    };

    /** POST /Insert/AsIsNoPk — insert body without generating a pk */
    const insertNoPk = async (req, res) => {
        const result = await db.insertOneNoPk(tableName, req.body);
        if (!result.KTF) return res.status(409).send(result.KReason);
        res.set('Content-Type', 'text/plain').send(result.SuccessText);
    };

    /** POST /Insert/AsIsAndTS — insert body with auto-pk and a server-side timestamp */
    const insertWithTimestamp = async (req, res) => {
        const result = await db.insertOneWithTS(tableName, req.body);
        if (!result.KTF) return res.status(409).send(result.KReason);
        res.set('Content-Type', 'text/plain').send(result.SuccessText);
    };

    /** POST /Insert/ColumnExist — insert body, default missing fields to empty objects */
    const insertColumnExist = async (req, res) => {
        const result = await db.insertOne(tableName, req.body || {});
        if (!result.KTF) return res.status(409).send(result.KReason);
        res.set('Content-Type', 'text/plain').send(result.SuccessText);
    };

    /** POST /Insert/SchemaColumnsOnly — insert only schema-defined columns */
    const insertSchemaOnly = async (req, res) => {
        const result = await db.insertSchemaOnly(tableName, req.body || {});
        if (!result.KTF) return res.status(409).send(result.KReason);
        res.set('Content-Type', 'text/plain').send(result.SuccessText);
    };

    /** POST /Insert/BulkAsIs — insert an array of records in one operation (V14/SV7 only) */
    const insertBulk = async (req, res) => {
        const result = await db.insertBulk(tableName, req.body);
        if (!result.KTF) return res.status(409).send(result.KReason);
        res.set('Content-Type', 'text/plain').send(result.SuccessText);
    };

    /**
     * POST /Insert/Default — insert a record initialising fields to empty objects.
     * Body: string[] of column names to initialise (V15/V16 only).
     */
    const insertWithDefaults = async (req, res) => {
        const result = await db.insertWithDefaults(tableName, req.body);
        if (!result.KTF) return res.status(409).send(result.KReason);
        res.set('Content-Type', 'text/plain').send(result.SuccessText);
    };

    /** POST /Insert/OnlyDefault — insert a record with only pk + timestamp, no user data (V15/V16 only) */
    const insertOnlyDefaults = async (req, res) => {
        const result = await db.insertOnlyDefaults(tableName);
        if (!result.KTF) return res.status(409).send(result.KReason);
        res.set('Content-Type', 'text/plain').send(result.SuccessText);
    };

    /** POST /Insert/PkReturn — insert body and return the assigned pk as plain text (V15/V16 only) */
    const insertReturnPk = async (req, res) => {
        const result = await db.insertReturnPk(tableName, req.body);
        if (!result.KTF) return res.status(409).send(result.KReason);
        res.send(String(result.SuccessText));
    };

    // ── Delete ────────────────────────────────────────────────────────────────

    /** DELETE /Delete/WithPk/:pk — permanently delete a record by primary key */
    const deleteByPk = async (req, res) => {
        const result = await db.deleteByPk(tableName, req.params.pk);
        if (!result.KTF) return res.status(404).send(result.KReason);
        res.status(200).send(result.JsonData);
    };

    // ── Alter ─────────────────────────────────────────────────────────────────

    /**
     * POST /Alter/WithPk/:pk        — update any fields on a record by primary key.
     * POST /Alter/ColumnsWithPk/:pk — same operation (originally validated specific columns).
     */
    const alterByPk = async (req, res) => {
        const result = await db.alterByPk(tableName, req.params.pk, req.body);
        if (!result.KTF) return res.status(404).send(result.KReason);
        res.status(200).send(result.JsonData);
    };

    // ── Filter ────────────────────────────────────────────────────────────────

    /** GET /Filter/RowFilter/:inKey/:inValue — return all records where field equals value */
    const filterRows = async (req, res) => {
        const result = await db.filterRows(tableName, req.params.inKey, req.params.inValue);
        if (!result.KTF) return res.status(404).send(result.KReason);
        res.status(200).json(result.JsonData);
    };

    // ── GroupBy ───────────────────────────────────────────────────────────────

    /** GET /GroupBy/SingleColumn/:ColumnName — { value: [records] } grouped by column */
    const groupBySingleColumn = async (req, res) => {
        const result = await db.groupBySingleColumn(tableName, req.params.ColumnName);
        if (!result.KTF) return res.status(409).send(result.KReason);
        res.set('Content-Type', 'text/plain').send(result.JsonData);
    };

    /** GET /GroupBy/SingleColLength/:ColumnName — { value: count } per group */
    const groupBySingleColLength = async (req, res) => {
        const result = await db.groupBySingleColLength(tableName, req.params.ColumnName);
        if (!result.KTF) return res.status(409).send(result.KReason);
        res.set('Content-Type', 'application/json').send(result.JsonData);
    };

    /** GET /GroupBy/SetSingleColumn/:ColumnName — first record per group */
    const groupBySetSingleColumn = async (req, res) => {
        const result = await db.groupBySetSingleColumn(tableName, req.params.ColumnName);
        if (!result.KTF) return res.status(409).send(result.KReason);
        res.set('Content-Type', 'application/json').send(result.JsonData);
    };

    /** POST /GroupBy/Sum — body: string[] of column names → sum of each column */
    const groupBySum = async (req, res) => {
        const result = await db.groupBySum(tableName, req.body);
        if (!result.KTF) return res.status(409).send(result.KReason);
        res.set('Content-Type', 'text/plain').send(result.JsonData);
    };

    // ── AggregateFunctions ────────────────────────────────────────────────────

    /** GET /AggregateFunctions/Count — total record count as plain text */
    const aggregateCount = async (req, res) => {
        const result = await db.readAll(tableName);
        if (!result.KTF) return res.status(404).send(result.KReason);
        const count = Array.isArray(result.JsonData) ? result.JsonData.length : 0;
        res.status(200).type('text/plain').send(`  ${count}`);
    };

    /**
     * Shared helper: fetches all records and extracts numeric values for a column.
     * @param {string} columnName - Case-insensitive column name to aggregate
     * @returns {number[]|null} Numeric values found, or null if no data
     */
    async function getNumericColumnValues(columnName) {
        const result = await db.readAll(tableName);
        if (!result.KTF || !Array.isArray(result.JsonData) || result.JsonData.length === 0) {
            return null;
        }
        const targetKey = columnName.toLowerCase();
        return result.JsonData
            .flatMap(row => Object.entries(row)
                .filter(([k]) => k.toLowerCase() === targetKey)
                .map(([, v]) => Number(v)))
            .filter(n => !isNaN(n));
    }

    /** GET /AggregateFunctions/Sum/:columnName — sum of a numeric column */
    const aggregateSum = async (req, res) => {
        const nums = await getNumericColumnValues(req.params.columnName);
        if (!nums) return res.status(400).send('Data is empty or not found.');
        if (!nums.length) return res.status(400).send(`Column '${req.params.columnName}' has no numeric values.`);
        res.status(200).send(` ${nums.reduce((a, b) => a + b, 0)}`);
    };

    /** GET /AggregateFunctions/Max/:columnName — maximum value in a numeric column */
    const aggregateMax = async (req, res) => {
        const nums = await getNumericColumnValues(req.params.columnName);
        if (!nums) return res.status(400).send('Data is empty or not found.');
        if (!nums.length) return res.status(400).send(`Column '${req.params.columnName}' has no numeric values.`);
        res.status(200).send(` ${Math.max(...nums)}`);
    };

    /** GET /AggregateFunctions/Min/:columnName — minimum value in a numeric column */
    const aggregateMin = async (req, res) => {
        const nums = await getNumericColumnValues(req.params.columnName);
        if (!nums) return res.status(400).send('Data is empty or not found.');
        if (!nums.length) return res.status(400).send(`Column '${req.params.columnName}' has no numeric values.`);
        res.status(200).send(` ${Math.min(...nums)}`);
    };

    /** GET /AggregateFunctions/Average/:columnName — arithmetic mean of a numeric column */
    const aggregateAverage = async (req, res) => {
        const nums = await getNumericColumnValues(req.params.columnName);
        if (!nums) return res.status(400).send('Data is empty or not found.');
        if (!nums.length) return res.status(400).send(`Column '${req.params.columnName}' has no numeric values.`);
        const sum = nums.reduce((a, b) => a + b, 0);
        res.status(200).send(`  ${sum / nums.length}`);
    };

    // ── SubTable ──────────────────────────────────────────────────────────────

    /** GET /SubTable/Read/AsIs/:RowIndex/:KeyName — read an embedded array field on a record */
    const subTableRead = async (req, res) => {
        const result = await db.subTableRead(tableName, req.params.RowIndex, req.params.KeyName);
        if (!result.KTF) return res.status(404).send(result.KReason);
        res.status(200).json(result.JsonData);
    };

    /** POST /SubTable/Insert/AsIs/:RowIndex/:KeyName — append an item to an embedded array */
    const subTableInsert = async (req, res) => {
        const result = await db.subTableInsert(tableName, req.params.RowIndex, req.params.KeyName, req.body);
        if (!result.KTF) return res.status(409).send(result.KReason);
        res.set('Content-Type', 'text/plain').send(result.SuccessText);
    };

    /** POST /SubTable/Insert/WithUuIdAndDT/:RowIndex/:KeyName — append with UUID + timestamp */
    const subTableInsertWithUuidAndDt = async (req, res) => {
        const result = await db.subTableInsertWithUuIdAndDT(tableName, req.params.RowIndex, req.params.KeyName, req.body);
        if (!result.KTF) return res.status(409).send(result.KReason);
        res.set('Content-Type', 'text/plain').send(result.SuccessText);
    };

    /** DELETE /SubTable/Delete/WithPk/:RowPk/:KeyName/:Key — remove an item from an embedded array */
    const subTableDelete = async (req, res) => {
        const result = await db.subTableDelete(tableName, req.params.RowPk, req.params.KeyName, req.params.Key);
        if (!result.KTF) return res.status(409).send(result.KReason);
        res.status(200).send(result.JsonData);
    };

    /** POST /SubTable/Alter/WithPk/:RowPk/:KeyName/:inPk — update an item inside an embedded array */
    const subTableAlter = async (req, res) => {
        const result = await db.subTableAlter(tableName, req.params.RowPk, req.params.KeyName, req.params.inPk, req.body);
        if (!result.KTF) return res.status(404).send(result.KReason);
        res.status(200).send(result.JsonData);
    };

    // ── ReadSchema ────────────────────────────────────────────────────────────

    /** GET /ReadSchema/AsIs — full column schema (field, title, isInput, type, etc.) */
    const readSchemaFull = (req, res) => {
        res.status(200).json(config.ColumnsWithSchema);
    };

    /** GET /ReadSchema/Both — column schema with only field + title properties */
    const readSchemaBoth = (req, res) => {
        res.status(200).json(config.ColumnsWithSchema.map(c => ({ field: c.field, title: c.title })));
    };

    /** GET /ReadSchema/FieldsOnly — array of column field names only */
    const readSchemaFieldsOnly = (req, res) => {
        res.status(200).json(config.Columns);
    };

    /** GET /ReadSchema/TitlesOnly — array of column display titles only */
    const readSchemaTitlesOnly = (req, res) => {
        res.status(200).json(config.ColumnsWithSchema.map(c => c.title));
    };

    return {
        // Read
        readAll, readByPk, readColumnsAsArray, readColumns,
        readSingleColumn, readSetSingleColumn, readKeyCount, readMaxRow,
        // Insert
        insertAsIs, insertNoPk, insertWithTimestamp, insertColumnExist,
        insertSchemaOnly, insertBulk, insertWithDefaults, insertOnlyDefaults, insertReturnPk,
        // Delete
        deleteByPk,
        // Alter
        alterByPk,
        // Filter
        filterRows,
        // GroupBy
        groupBySingleColumn, groupBySingleColLength, groupBySetSingleColumn, groupBySum,
        // AggregateFunctions
        aggregateCount, aggregateSum, aggregateMax, aggregateMin, aggregateAverage,
        // SubTable
        subTableRead, subTableInsert, subTableInsertWithUuidAndDt, subTableDelete, subTableAlter,
        // ReadSchema
        readSchemaFull, readSchemaBoth, readSchemaFieldsOnly, readSchemaTitlesOnly,
    };
}
