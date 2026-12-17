# HTTP services

Training describes a local handler. See SERVICES.md for boundaries and dependencies.

|ID|Screen|Method and path|Roles|Status|
|---|---|---|---|---|
|0|UI01|GET /sessions/current|Self|Training|
|1|UI01|DELETE /sessions/current|Self|Training|
|2|UI01|POST /auth/callback|OIDC callback|Disabled|
|3|UI02|GET /sessions/workspaces|Self|Training|
|4|UI02|POST /sessions/scope|Self|Training|
|5|UI03|GET /operations/health|X|Training|
|6|UI04|GET /operations/jobs|X|Training|
|7|UI04|GET /jobs/{id}|Requester or X|Training|
|8|UI05|GET /tenants|X|Training|
|9|UI06|GET /tenants/{id}|A, X|Training|
|10|UI06|POST /tenants/{id}/change-requests|X|Independent review|
|11|UI07|GET /subscriptions/current|B|Training|
|12|UI07|POST /subscriptions/renewal-requests|B|Worker|
|13|UI08|GET /billing/reconciliations|B, L|Training|
|14|UI08|POST /billing/reconciliations/{id}/reviews|L|Training|
|15|UI08|POST /billing/events|Provider|Disabled|
|16|UI09|GET /branches|M, A|Training|
|17|UI09|POST /branches|A|Training|
|18|UI10|GET /branches/{id}/brands|M, A|Training|
|19|UI10|POST /branches/{id}/assignments|A|Independent review|
|20|UI11|GET /users|A, U|Training|
|21|UI11|POST /users/invitations|A|Independent review|
|22|UI12|GET /users/{id}/sessions|A, U|Training|
|23|UI12|POST /users/{id}/revocations|A|Training|
|24|UI13|GET /roles/{id}|A, U|Training|
|25|UI13|POST /roles/{id}/changes|A|Independent review|
|26|UI14|GET /memberships/{id}/scope|M, A, U|Training|
|27|UI14|POST /memberships/{id}/grants|A|Independent review|
|28|UI15|GET /reports/overview|S, I, M, F, O, U|Training|
|29|UI16|GET /reports/conversion|M, U|Training|
|30|UI17|GET /customers|S, M|Training|
|31|UI18|POST /customers|S|Training|
|32|UI18|GET /customers/{id}|S, M|Training|
|33|UI18|POST /customers/{id}/consents|S|Training|
|34|UI19|GET /vehicles|S, I, M|Training|
|35|UI19|POST /ownerships|S|Training|
|36|UI20|POST /vehicles|S|Training|
|37|UI20|GET /vehicles/{id}|S, I, M|Training|
|38|UI21|GET /campaigns|S, M|Training|
|39|UI22|POST /campaigns|M|Independent review|
|40|UI22|GET /campaigns/{id}|M, A|Training|
|41|UI22|POST /campaigns/{id}/publish|M|Training|
|42|UI23|GET /cases|S, I, M, F, O|Training|
|43|UI23|POST /drafts|S|Training|
|44|UI23|PATCH /drafts/{id}|S|Training|
|45|UI23|GET /drafts/{id}|S|Training|
|46|UI24|POST /cases|S|Training|
|47|UI24|GET /cases/{id}|S, M|Training|
|48|UI24|POST /cases/{id}/cancel|S, M|Training|
|49|UI25|GET /cases/{id}/inspections|I, H|Training|
|50|UI25|POST /cases/{id}/findings|I|Training|
|51|UI25|POST /inspections|I|Training|
|52|UI26|GET /inspections/{id}|I, H|Training|
|53|UI26|POST /cases/{id}/sign|I|Training|
|54|UI26|POST /inspections/{id}/reviews|H|Training|
|55|UI27|GET /inspections/{id}/suggestions|I, H|Training|
|56|UI27|POST /inspections/{id}/analysis|I, H|Disabled|
|57|UI28|GET /suggestions/{id}|I, H|Training|
|58|UI28|POST /suggestions/{id}/decisions|I, H|Training|
|59|UI29|GET /market-references|I, M|Training|
|60|UI29|POST /market-references|I|Training|
|61|UI30|GET /valuations/{id}|I, M|Training|
|62|UI30|POST /cases/{id}/valuations|I|Training|
|63|UI31|GET /approvals|I, M|Training|
|64|UI31|POST /valuations/{id}/submit|M|Training|
|65|UI32|GET /approvals/{id}|M|Training|
|66|UI32|POST /approvals/{id}/decisions|M|Training|
|67|UI32|POST /valuations/{id}/decisions|M|Training|
|68|UI33|GET /stock|S, M, V|Training|
|69|UI34|GET /reservations/{id}|S, V|Training|
|70|UI34|POST /reservations|V|Training|
|71|UI35|GET /cases/{id}/shortlist|S, M|Training|
|72|UI36|GET /cases/{id}/comparison|S, F|Training|
|73|UI37|GET /cases/{id}/finance-review|S, F|Training|
|74|UI37|POST /cases/{id}/finance-reviews|F|Training|
|75|UI38|GET /offers/{id}/schedule|S, F|Training|
|76|UI38|POST /offers/{id}/schedules|F|Training|
|77|UI39|GET /offers/{id}|S, M, F|Training|
|78|UI39|POST /offers|S|Training|
|79|UI40|GET /offers/{id}/responses|S, M|Training|
|80|UI40|POST /offers/{id}/responses|S|Training|
|81|UI41|GET /cases/{id}/delivery|M, V, O|Training|
|82|UI41|POST /cases/{id}/finalize|O|Disabled|
|83|UI42|GET /deliveries/{id}/resale|M, F, O|Training|
|84|UI42|POST /deliveries/{id}/resales|M|Training|
|85|UI43|GET /cases/{id}/timeline|S, I, M, F, O|Training|
|86|UI44|GET /workflows/{id}|M, O|Training|
|87|UI44|POST /workflows/{id}/recovery|O|Worker|
|88|UI45|GET /offers/{id}/artifacts|S, M, F, O|Training|
|89|UI45|POST /files|S, O, I|Training|
|90|UI45|GET /files/{id}/content|Scoped owner|Training|
|91|UI46|GET /postings/{id}|S, O|Training|
|92|UI46|POST /offers/{id}/handoff|S|Training|
|93|UI46|POST /offers/{id}/postings|S|Training|
|94|UI47|GET /notifications|Self|Training|
|95|UI47|POST /notifications/{id}/read|Self|Training|
|96|UI48|GET /alerts|M, O, X|Training|
|97|UI48|POST /alerts/{id}/acknowledgements|M, O, X|Training|
|98|UI49|GET /reports/performance|M, U|Training|
|99|UI49|POST /reports/exports|M|Worker|
|100|UI50|GET /reports/exports|M, U|Training|
|101|UI50|POST /reports/exports/{id}/download-grants|M|Training|
|102|UI51|GET /audit-events|M, U|Training|
|103|UI52|GET /retention/holds|U, D|Training|
|104|UI52|POST /retention/holds|D|Training|
|105|UI53|GET /policies|M, A, U|Training|
|106|UI53|POST /policies/{id}/publish|A|Training|
|107|UI54|GET /templates|H, F, A|Training|
|108|UI54|POST /templates|A|Training|
|109|UI55|GET /imports|O, U|Training|
|110|UI55|POST /imports|O|Independent review|
|111|UI56|GET /imports/{id}|O, U|Training|
|112|UI56|POST /imports/{id}/apply|O|Training|
|113|UI53|GET /reviews|A, X, M, U, O|Training|
|114|UI53|POST /reviews/{id}/decisions|A, X, M, U|Training|
|115|UI53|POST /policies/{id}/versions|A|Independent review|
|116|UI11|POST /users/{id}/disable-requests|A|Independent review|
|117|UI52|GET /customers/{id}/retention|D, U|Training|
