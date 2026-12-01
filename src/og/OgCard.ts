import { Html } from '@effect/ui/html';
import { Var } from '@pleat/core';
import { css } from '@pleat/ui';
import { Schema } from 'effect';

import { rows } from '../data/home.ts';
import * as styles from './OgCard.styles.ts';

// The social preview image. tools/og/render.ts renders it to public/og.png.
const highlighted = 'applications';

export const OgCard = Html.component({
	name: 'OgCard',
	model: Schema.Struct({}),
	message: Schema.Never,
}).make({
	init: () => ({}),
	update: {},
	view: (h) =>
		h.div
			.pipe(css(styles.card))
			.children(
				h.header
					.pipe(css(styles.header))
					.children(
						h.span.pipe(css(styles.brand)).children('carneloot'),
						h.span('Londrina, Brazil'),
					),
				h.h1
					.pipe(css(styles.title))
					.children('I’m Matheus. I build software, mostly in TypeScript.'),
				h.ul
					.pipe(css(styles.list))
					.children(
						rows
							.slice(1)
							.map((row, index) =>
								h.li
									.pipe(
										css(
											styles.row,
											Var.bind(
												styles.tint,
												row.id === highlighted ? row.tint : 'transparent',
											),
										),
									)
									.children(
										h.span
											.pipe(css(styles.number))
											.children(String(index + 1).padStart(2, '0')),
										h.span.pipe(css(styles.name)).children(row.name),
										h.span
											.pipe(css(styles.metadata))
											.children(
												row.metadata.map((line) =>
													h.span.pipe(css(styles.metadataLine)).children(line),
												),
											),
									),
							),
					),
			),
});
