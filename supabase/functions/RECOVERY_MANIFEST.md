# Recovered Supabase Edge Functions

Read-only source recovery from the live MEA BOKO SUPER APP Supabase project.
Snapshots below reflect deployed function versions at recovery time. They have not been redeployed.

| Function | Live version | verify_jwt | SHA-256 |
|---|---:|---:|---|
| social-approval-dispatch | 2 | true | `aa735f639579040084762d82c1f415634f7386e3b310da5bdb8b32f5dce184bd` |
| bootstrap-meaboko-admin | 1 | true | `27cc0d4625f02aaaaa283bfa509228fc7c7d7c7832f42dde50826fe3a4c5138d` |
| mea-boko-translator | 3 | true | `af122dbc0e7bcb8d885304c0fb478f6fa21e03cc2ed4031aced68732caf58764` |
| mea-boko-super-ai | 10 | false | `5d0fd5ecbebbc85a0c1ef9ee8b9afd5e5b78c8edd5b0b7f16ce60b7e760cad5e` |
| social-approval-status | 3 | true | `7452bb8f5a61bdc4a0a7178d57be0e116bc59b07c8be14d8141de693895a0d27` |
| mea-boko-photo-product | 6 | true | `a562226e46a447ab3cf99b6344223116ea9672547242245e63b85c4af17ecf6e` |
| mea-boko-make-ai | 4 | false | `5850df805fdd485021964b68637243e02e1d0a2684879094add94a82dbd20ba2` |

## Recovery notes
- Source retrieved from the active Supabase project on 2026-12-20.
- No production function or database object was changed.
- Review dependencies, secrets, CORS, authentication, and behavior before deployment.
- Historical SQL migration contents are not reconstructed by this snapshot.