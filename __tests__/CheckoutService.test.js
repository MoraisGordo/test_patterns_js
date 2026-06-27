import { UserMother } from '../test_builders/UserMother.js';
import { CheckoutService } from "../src/services/CheckoutService.js";
import { CarrinhoBuilder } from "../test_builders/CarrinhoBuilder.js";
import { Item } from "../src/domain/Item.js";
import { Pedido } from "../src/domain/Pedido.js";


describe('quando o pagamento falha', () => {

    test('deve retornar null', async () => {

        // Arrange

        const carrinho = new CarrinhoBuilder().build();

        const gatewayStub = {
            cobrar: jest.fn().mockResolvedValue({ success: false })
        };

        // Dummies (não serão utilizados)
        const repositoryDummy = {};
        const emailDummy = {};

        const checkoutService = new CheckoutService(
            gatewayStub,
            repositoryDummy,
            emailDummy
        );

        // Act

        const pedido = await checkoutService.processarPedido(
            carrinho,
            "4111111111111111"
        );

        // Assert
        expect(pedido).toBeNull();

    });

});


describe('quando um cliente Premium finaliza a compra', () => {

    test('deve aplicar desconto e enviar e-mail', async () => {

        // Arrange

        const usuarioPremium = UserMother.umUsuarioPremium();

        const carrinho = new CarrinhoBuilder()
            .comUser(usuarioPremium)
            .comItens([
                new Item("Produto 1", 100),
                new Item("Produto 2", 100)
            ])
            .build();

        // Stub do Gateway
        const gatewayStub = {
            cobrar: jest.fn().mockResolvedValue({ success: true })
        };

        // Stub do Repositório
        const pedidoSalvo = new Pedido(
            1,
            carrinho,
            180,
            "PROCESSADO"
        );

        const repositoryStub = {
            salvar: jest.fn().mockResolvedValue(pedidoSalvo)
        };

        // Mock do Email
        const emailMock = {
            enviarEmail: jest.fn().mockResolvedValue()
        };

        const checkoutService = new CheckoutService(
            gatewayStub,
            repositoryStub,
            emailMock
        );

        // Act

        await checkoutService.processarPedido(
            carrinho,
            "4111111111111111"
        );

        // Assert

        expect(gatewayStub.cobrar)
            .toHaveBeenCalledWith(180, "4111111111111111");

        expect(emailMock.enviarEmail)
            .toHaveBeenCalledTimes(1);

        expect(repositoryStub.salvar).toHaveBeenCalledTimes(1);
        expect(emailMock.enviarEmail)
            .toHaveBeenCalledWith(
                "premium@email.com",
                "Seu Pedido foi Aprovado!",
                expect.stringContaining("Pedido 1")
            );

    });

});