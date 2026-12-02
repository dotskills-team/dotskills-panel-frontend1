/** Commission amounts can have paisa, so unlike project values they are not rounded off. */
export const money = (value: number) =>
    new Intl.NumberFormat("en-BD", {
        style: "currency",
        currency: "BDT",
        currencyDisplay: "narrowSymbol",
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(value);
