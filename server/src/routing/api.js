import express from 'express'
import { queryDb } from '../db/connection'
import { schema } from '../db/schema'
import { collections } from '../db/data-app.js'

const api = express.Router()

const selectCollectionItem = (collectionName='', itemId, tags = null) => 
{
	const types = collections[collectionName].types

	return {
		text: `
			SELECT *
			FROM (
				(
					SELECT i.*, t.name AS type
					FROM item i
					JOIN type t ON i.type_id = t.id
					WHERE t.name = ANY($1)
						AND i.id IS DISTINCT FROM $2
						AND (
							$3::text[] IS NULL
							OR EXISTS (
								SELECT 1
								FROM item_tag it
								JOIN tag tg ON it.tag_id = tg.id
								WHERE it.item_id = i.id AND tg.name = ANY($3)
							)
						)
					ORDER BY COALESCE(i.edited, i.created) DESC, i.id DESC
					LIMIT 5
				)
				UNION ALL
				(
					SELECT i.*, t.name AS type
					FROM item i
					JOIN type t ON i.type_id = t.id
					WHERE i.id = $2
				)
			) AS combined
			ORDER BY COALESCE(edited, created) DESC, id DESC
		`,
		values: [ types, itemId, tags ]
	}
}


const TAG_COLORS = [
	'#f9e79f',
	'#a9dfbf',
	'#aed6f1',
	'#d7bde2',
	'#f5cba7',
	'#f5b7b1',
	'#a3e4d7',
	'#d5f5e3',
	'#fdebd0',
	'#e8daef',
]

const randomTagColor = () =>
	TAG_COLORS[Math.floor(Math.random() * TAG_COLORS.length)]


api.get('/api/tags', async (req, res) => {
	try {
		const { rows } = await queryDb({
			text: 'SELECT id, name, color FROM tag ORDER BY name'
		})

		res.json(rows)
	}
	catch (error) {
		res.status(500).json({ error: error.message })
	}
})


api.post('/api/tags', async (req, res) => {
	try {
		const name = String(req.body?.name ?? '').trim()

		if (!name) {
			return res.status(400).json({ error: 'Tag name is required' })
		}

		if (name.length > 100) {
			return res.status(400).json({ error: 'Tag name is too long' })
		}

		const { rows } = await queryDb({
			text: `
				INSERT INTO tag (name, color)
				VALUES ($1, $2)
				RETURNING id, name, color
			`,
			values: [ name, randomTagColor() ]
		})

		res.status(201).json(rows[0])
	}
	catch (error) {
		if (error.code === '23505') {
			return res.status(409).json({ error: 'Tag already exists' })
		}

		res.status(500).json({ error: error.message })
	}
})


api.get('/api/collection/:collection_name?/:item_id?', async (req, res) => {
	try {
		const { collection_name, item_id } = req.params
		const rawTags = req.query.tags
		const tags = rawTags
			? String(rawTags).split(',').map(t => t.trim()).filter(Boolean)
			: null

		const query = selectCollectionItem(collection_name, item_id, tags && tags.length ? tags : null)

		const rows = await queryDb(query)

		res.json(rows.rows)
	}
	catch (error) {
		res.status(500).json({ error: error.message })
	}
})


const emptyTree = JSON.stringify([
	{ type: 'paragraph', children: [{ text: '' }] }
])

api.post('/api/collection/:collection_name', async (req, res) => {
	try {
		const { collection_name } = req.params
		const collection = collections[collection_name]

		if (!collection) {
			return res.status(404).json({ error: 'Unknown collection' })
		}

		const typeName = collection.defaultType

		if (!typeName) {
			return res.status(400).json({ error: 'No default type for this collection' })
		}

		const typeResult = await queryDb({
			text: 'SELECT id FROM type WHERE name = $1',
			values: [ typeName ]
		})

		if (!typeResult.rows.length) {
			return res.status(400).json({ error: `Unknown type: ${ typeName }` })
		}

		const inserted = await queryDb({
			text: `
				INSERT INTO item (type_id, title, tree)
				VALUES ($1, '', $2)
				RETURNING id
			`,
			values: [ typeResult.rows[0].id, emptyTree ]
		})

		res.status(201).json({ id: inserted.rows[0].id })
	}
	catch (error) {
		res.status(500).json({ error: error.message })
	}
})


api.post('/api/collection/:collection_name/:item_id', async (req, res) => {
	try {
		const { item_id } = req.params
		const { title, tree } = req.body

		if (title && tree) {
			await queryDb({
				text: `
					UPDATE item 
					SET 
						title = $2, 
						tree = $3, 
						edited = NOW() 
					WHERE id = $1
				`,
				values: [ item_id, title, tree ]
			})

			res.json({ success: true, itemId: item_id })
		}
	}
	catch (error) {
		res.status(500).json({ error: error.message })
	}
})

export { api }