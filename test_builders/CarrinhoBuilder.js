import { Carrinho } from "../src/domain/Carrinho.js";
import { Item } from "../src/domain/Item.js";
import { UserMother } from "./UserMother.js";

export class CarrinhoBuilder {

    constructor() {
        this.user = UserMother.umUsuarioPadrao();

        // Carrinho padrão com um item de R$100
        this.itens = [
            new Item("Produto Padrão", 100)
        ];
    }

    comUser(user) {
        this.user = user;
        return this;
    }

    comItens(itens) {
        this.itens = itens;
        return this;
    }

    vazio() {
        this.itens = [];
        return this;
    }

    build() {
        return new Carrinho(this.user, this.itens);
    }

}