-- Exact-address block for repeated unsolicited promotional form submissions.
insert into public.lead_email_blocks (email)
values ('hello@startup.talk')
on conflict (email) do nothing;
