-- Reload the API schema cache after 20261112120000_feed_run_finish_keep_due.sql changed feed_run_finish's signature.
-- Without it PostgREST keeps the old signature and calls with p_keep_due fail ("Could not find the function"),
-- found 12 Nov 2026. Forward-only: a separate migration rather than an edit to the applied one.
notify pgrst, 'reload schema';
