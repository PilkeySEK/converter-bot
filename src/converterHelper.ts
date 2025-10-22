export enum Unit {
    Inch = "in",
    Centimeter = "cm"
}

export function convert(from: Unit, to: Unit, value: number): number {
    if(from === to) return value;
    switch (from) {
        case Unit.Inch: {
            switch(to) {
                case Unit.Centimeter: {
                    return inchToCentimeter(value);
                }
            }
        }
        case Unit.Centimeter: {
            switch(to) {
                case Unit.Inch: {
                    return centimeterToInch(value);
                }
            }
        }
    }
    return 0;
}

function inchToCentimeter(value: number): number {
    return value * 2.54;
}

function centimeterToInch(value: number): number {
    return value / 2.54;
}