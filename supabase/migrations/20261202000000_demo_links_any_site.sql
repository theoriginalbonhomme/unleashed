-- Demo links may come from any website, as long as they are https.
alter table public.demos drop constraint if exists demos_link_check;
alter table public.demos add constraint demos_link_check check (
  link ~ '^https://[^[:space:]/]+\.[^[:space:]/]+'
  and length(link) <= 2048
);
