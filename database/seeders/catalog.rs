use crate::models::{IngredientUnit, Tag};
use laravel::db::{col, seeder};
use laravel::model::create;
use laravel::str::{Uuid, uuid};

const TAG_NAMES: [&str; 12] = [
    "breakfast",
    "lunch",
    "dinner",
    "dessert",
    "snack",
    "quick",
    "vegetarian",
    "vegan",
    "comfort-food",
    "baked",
    "meal-prep",
    "family",
];

struct UnitSeed {
    code: &'static str,
    symbol: &'static str,
    name_fr: &'static str,
    name_en: &'static str,
    system: &'static str,
    conversion_factor: f64,
    is_fraction_allowed: bool,
    base_code: Option<&'static str>,
}

const UNIT_SEEDS: [UnitSeed; 14] = [
    UnitSeed { code: "UNIT", symbol: "u", name_fr: "unité", name_en: "unit", system: "count", conversion_factor: 1.0, is_fraction_allowed: false, base_code: None },
    UnitSeed { code: "PIECE", symbol: "pc", name_fr: "pièce", name_en: "piece", system: "count", conversion_factor: 1.0, is_fraction_allowed: true, base_code: None },
    UnitSeed { code: "PINCH", symbol: "pincée", name_fr: "pincée", name_en: "pinch", system: "count", conversion_factor: 1.0, is_fraction_allowed: true, base_code: None },
    UnitSeed { code: "CLOVE", symbol: "gousse", name_fr: "gousse", name_en: "clove", system: "count", conversion_factor: 1.0, is_fraction_allowed: false, base_code: None },

    UnitSeed { code: "G", symbol: "g", name_fr: "gramme", name_en: "gram", system: "metric", conversion_factor: 1.0, is_fraction_allowed: false, base_code: None },
    UnitSeed { code: "KG", symbol: "kg", name_fr: "kilogramme", name_en: "kilogram", system: "metric", conversion_factor: 1000.0, is_fraction_allowed: true, base_code: Some("G") },

    UnitSeed { code: "ML", symbol: "ml", name_fr: "millilitre", name_en: "milliliter", system: "metric", conversion_factor: 1.0, is_fraction_allowed: false, base_code: None },
    UnitSeed { code: "L", symbol: "L", name_fr: "litre", name_en: "liter", system: "metric", conversion_factor: 1000.0, is_fraction_allowed: true, base_code: Some("ML") },

    UnitSeed { code: "TSP", symbol: "c. à thé", name_fr: "cuillère à thé", name_en: "teaspoon", system: "culinary", conversion_factor: 5.0, is_fraction_allowed: true, base_code: Some("ML") },
    UnitSeed { code: "TBSP", symbol: "c. à soupe", name_fr: "cuillère à soupe", name_en: "tablespoon", system: "culinary", conversion_factor: 15.0, is_fraction_allowed: true, base_code: Some("ML") },

    UnitSeed { code: "CUP", symbol: "tasse", name_fr: "tasse", name_en: "cup", system: "imperial", conversion_factor: 250.0, is_fraction_allowed: true, base_code: Some("ML") },
    UnitSeed { code: "FL_OZ", symbol: "fl oz", name_fr: "once liquide", name_en: "fluid ounce", system: "imperial", conversion_factor: 29.5735, is_fraction_allowed: true, base_code: Some("ML") },

    UnitSeed { code: "OZ", symbol: "oz", name_fr: "once", name_en: "ounce", system: "imperial", conversion_factor: 28.3495, is_fraction_allowed: true, base_code: Some("G") },
    UnitSeed { code: "LB", symbol: "lb", name_fr: "livre", name_en: "pound", system: "imperial", conversion_factor: 453.592, is_fraction_allowed: true, base_code: Some("G") },
];

#[seeder(without_events)]
pub async fn tags() -> laravel::Result<()> {
    for name in TAG_NAMES {
        if Tag::query().filter(col("name").eq(name)).exists().await?{
            continue;
        }
        create!(Tag {
            id: uuid(),
            name: name.to_string(),
        })
            .await?;
    }
    Ok(())
}

#[seeder(without_events)]
pub async fn units() -> laravel::Result<()> {
    for unit in UNIT_SEEDS.iter().filter(|u| u.base_code.is_none()) {
        if IngredientUnit::query().filter(col("code").eq(unit.code)).exists().await? {
            continue;
        }
        create!(IngredientUnit {
            id: uuid(),
            code: unit.code.to_string(),
            symbol: unit.symbol.to_string(),
            name_fr: unit.name_fr.to_string(),
            name_en: unit.name_en.to_string(),
            system: unit.system.to_string(),
            base_unit_id: None::<Uuid>,
            conversion_factor: unit.conversion_factor,
            is_fraction_allowed: unit.is_fraction_allowed,
            is_active: true,
        })
            .await?;
    }

    for unit in UNIT_SEEDS.iter().filter(|u| u.base_code.is_some()) {
        if IngredientUnit::query().filter(col("code").eq(unit.code)).exists().await? {
            continue;
        }

        let base_id = match unit.base_code {
            Some(code) => IngredientUnit::query()
                .filter(col("code").eq(code))
                .first()
                .await?
                .map(|u| u.id),
            None => None,
        };

        create!(IngredientUnit {
            id: uuid(),
            code: unit.code.to_string(),
            symbol: unit.symbol.to_string(),
            name_fr: unit.name_fr.to_string(),
            name_en: unit.name_en.to_string(),
            system: unit.system.to_string(),
            base_unit_id: base_id,
            conversion_factor: unit.conversion_factor,
            is_fraction_allowed: unit.is_fraction_allowed,
            is_active: true,
        })
            .await?;
    }

    Ok(())
}