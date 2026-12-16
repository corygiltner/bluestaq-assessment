CREATE TABLE `grants` (
	`created_at` integer NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`item_id` text NOT NULL,
	`level` text NOT NULL,
	`team_id` text,
	`updated_at` integer NOT NULL,
	`user_id` text,
	FOREIGN KEY (`item_id`) REFERENCES `items`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`team_id`) REFERENCES `teams`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "grants_level" CHECK("grants"."level" in ('read', 'comment', 'edit')),
	CONSTRAINT "grants_grantee" CHECK(("grants"."user_id" is null) <> ("grants"."team_id" is null))
);
--> statement-breakpoint
CREATE INDEX `grants_user_id` ON `grants` (`user_id`);--> statement-breakpoint
CREATE INDEX `grants_team_id` ON `grants` (`team_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `grants_item_id_user_id` ON `grants` (`item_id`,`user_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `grants_item_id_team_id` ON `grants` (`item_id`,`team_id`);