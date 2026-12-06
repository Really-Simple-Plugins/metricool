<?php

declare(strict_types=1);

namespace Metricool\Tests\Unit\Support\Validation;

use Brain\Monkey\Functions;
use Metricool\Exceptions\ValidationException;
use Metricool\Support\Validation\Validator;
use Metricool\Tests\Unit\AbstractTestCase;

class ValidatorTest extends AbstractTestCase
{
    public function testValidatedReturnsOnlyFieldsWithRules(): void
    {
        $validated = Validator::validate(
            ['name' => 'Wim', 'unknown' => 'dropped'],
            ['name' => 'required|string']
        );

        $this->assertSame(['name' => 'Wim'], $validated);
    }

    public function testFailedRequiredRuleStopsOtherRules(): void
    {
        $validator = Validator::make(['password' => ''], ['password' => 'required|min:8']);

        $this->assertSame(['password' => ['password is required.']], $validator->errors());
    }

    public function testOptionalRulesSkipEmptyValues(): void
    {
        $validator = Validator::make(['website' => ''], ['website' => 'url|min:8']);

        $this->assertTrue($validator->passes());
    }

    public function testAllFailedOptionalRulesAreReported(): void
    {
        $validator = Validator::make(['code' => 'abc'], ['code' => 'min:5|in:countries,referers']);

        $this->assertSame(
            ['code' => ['code must be at least 5.', 'code is invalid.']],
            $validator->errors()
        );
    }

    public function testEmailRuleUsesWordPressCheck(): void
    {
        $email = 'not-an-email';
        Functions\expect('is_email')->once()->with($email)->andReturn(false);

        $validator = Validator::make(['email' => $email], ['email' => 'email']);

        $this->assertSame(['email' => ['email must be a valid email address.']], $validator->errors());
    }

    public function testRequiredIfOnlyAppliesWhenOtherFieldMatches(): void
    {
        $rules = ['alternativeEmail' => 'requiredIf:sendToAlternativeEmail,true'];

        $this->assertTrue(Validator::make(['sendToAlternativeEmail' => false], $rules)->passes());
        $this->assertTrue(Validator::make(['sendToAlternativeEmail' => true], $rules)->fails());
    }

    public function testMatchesRuleComparesWithOtherField(): void
    {
        $rules = ['passwordConfirmation' => 'matches:password'];

        $this->assertTrue(Validator::make(['password' => 'secret', 'passwordConfirmation' => 'secret'], $rules)->passes());
        $this->assertTrue(Validator::make(['password' => 'secret', 'passwordConfirmation' => 'other'], $rules)->fails());
    }

    public function testValidateThrowsExceptionWithErrors(): void
    {
        try {
            Validator::validate([], ['name' => 'required']);
            $this->fail('Expected a ValidationException.');
        } catch (ValidationException $exception) {
            $this->assertSame(['name' => ['name is required.']], $exception->errors());
        }
    }

    public function testUnknownRuleThrowsException(): void
    {
        $this->expectException(\InvalidArgumentException::class);

        Validator::make(['name' => 'Wim'], ['name' => 'doesNotExist'])->passes();
    }

    /**
     * @dataProvider emptyValueProvider
     * @param mixed $value
     */
    public function testIsEmptyValue($value, bool $expectedEmpty): void
    {
        $this->assertSame($expectedEmpty, Validator::isEmptyValue($value));
    }

    public function emptyValueProvider(): array
    {
        return [
            'null' => [null, true],
            'whitespace' => ['  ', true],
            'empty array' => [[], true],
            'false' => [false, false],
            'zero string' => ['0', false],
            'zero' => [0, false],
        ];
    }
}
