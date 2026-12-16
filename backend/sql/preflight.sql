-- Review-only. Run over a protected staging copy with full read visibility.
-- Counts for all scopes require a trusted cross-tenant reviewer role.
SELECT 'conflicting open attempts' AS issue,count(*) FROM
 (SELECT invoice_id FROM flux.payment_attempts WHERE state IN ('pending','unknown','submitted') GROUP BY invoice_id HAVING count(*)>1) x
UNION ALL SELECT 'posted invoice mismatch',count(*) FROM flux.invoices i WHERE posted_at IS NOT NULL AND total IS DISTINCT FROM (SELECT sum(amount) FROM flux.invoice_lines WHERE invoice_id=i.id)
UNION ALL SELECT 'unpaired handoffs',count(*) FROM flux.handoffs h WHERE (SELECT count(DISTINCT a.locale) FROM flux.artifacts a JOIN flux.files f ON f.id=a.file_id JOIN flux.postings p ON p.id=a.posting_id WHERE p.id=h.posting_id AND f.scan_state='cleared' AND a.terms_digest=p.digest)<>2
UNION ALL SELECT 'mismatched delivery evidence',count(*) FROM flux.deliveries d JOIN flux.responses x ON x.id=d.response_id JOIN flux.handoffs h ON h.id=x.handoff_id JOIN flux.postings p ON p.id=h.posting_id JOIN flux.offers o ON o.id=p.offer_id WHERE d.case_id<>o.case_id OR x.outcome<>'accepted' OR h.simulated
UNION ALL SELECT 'legacy settlement requiring review',count(*) FROM flux.offers WHERE settlement>0 AND state IN ('approved','issued','accepted')
UNION ALL SELECT 'existing provider receipts for reconciliation',count(*) FROM flux.provider_events;
