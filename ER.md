# ER Diagram

```mermaid
erDiagram
    users ||--o{ sales : "sells"
    sales ||--o{ sale_items : "contains"
    products ||--o{ sale_items : "appears in"

    users {
        serial id PK
        text username UK
        text password_hash
        role role "admin, cashier"
        timestamptz created_at
    }
    products {
        serial id PK
        text name
        integer price_satang "0 or more"
        integer stock "0 or more"
        timestamptz created_at
    }
    sales {
        serial id PK
        integer seller_id FK
        integer total_satang
        timestamptz created_at
    }
    sale_items {
        serial id PK
        integer sale_id FK "delete with sale"
        integer product_id FK
        integer quantity "more than 0"
        integer unit_price_satang
    }
```