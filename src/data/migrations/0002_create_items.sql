CREATE TABLE `items` (
	`content_key` text,
	`content_size` integer,
	`content_type` text,
	`created_at` integer NOT NULL,
	`created_by` text NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`parent_id` text,
	`team_id` text NOT NULL,
	`type` text NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`team_id`) REFERENCES `teams`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`parent_id`,`team_id`) REFERENCES `items`(`id`,`team_id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "items_type" CHECK("items"."type" in ('folder', 'document')),
	CONSTRAINT "items_content" CHECK(("items"."content_key" is null) = ("items"."content_type" is null) and ("items"."content_key" is null) = ("items"."content_size" is null) and ("items"."type" = 'document' or "items"."content_key" is null))
);
--> statement-breakpoint
CREATE INDEX `items_parent_id_team_id_id` ON `items` (`parent_id`,`team_id`,`id`);--> statement-breakpoint
CREATE UNIQUE INDEX `items_id_team_id` ON `items` (`id`,`team_id`);