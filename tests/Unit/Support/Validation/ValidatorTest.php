<?php

declare(strict_types=1);

namespace Metricool\Tests\Unit\Support\Validation;

use Brain\Monkey\Functions;
use Metricool\Tests\Unit\AbstractTestCase;
use Metricool\Support\Validation\Validator;
use Metricool\Exceptions\ValidationException;

/**
 * Tests how {@see Validator} applies the rules to the request data and which
 * errors it gives.
 */
class ValidatorTest extends AbstractTestCase
{
    /**
     * `validate()` returns only the fields that have a rule. It removes the
     * other fields, so unknown request data does not get to the code.
     */
    public function testValidateReturnsOnlyFieldsWithRules(): void
    {
        $data = ['name' => 'Wim', 'unknown' => 'dropped'];
        $rules = ['name' => 'required|string'];

        $validated = Validator::validate($data, $rules);

        $this->assertSame(['name' => 'Wim'], $validated);
    }

    /**
     * When the `required` rule fails, the validator does not check the other
     * rules of the field. The field gets only the "required" error.
     */
    public function testFailedRequiredRuleStopsOtherRules(): void
    {
        $validator = Validator::make(['password' => ''], ['password' => 'required|min:8']);

        $errors = $validator->errors();

        $this->assertSame(['password' => ['password is required.']], $errors);
    }

    /**
     * A field without the `required` rule can be empty. The validator does
     * not check its other rules.
     */
    public function testOptionalRulesSkipEmptyValues(): void
    {
        $validator = Validator::make(['website' => ''], ['website' => 'url|min:8']);

        $passes = $validator->passes();

        $this->assertTrue($passes);
    }

    /**
     * When more rules of a field fail, the field gets one error for each
     * failed rule.
     */
    public function testAllFailedOptionalRulesAreReported(): void
    {
        $validator = Validator::make(['code' => 'abc'], ['code' => 'min:5|in:countries,referers']);
        $expectedErrors = [
            'code' => ['code must be at least 5.', 'code is invalid.'],
        ];

        $errors = $validator->errors();

        $this->assertSame($expectedErrors, $errors);
    }

    /**
     * The `email` rule uses the WordPress function `is_email()` for the check.
     */
    public function testEmailRuleUsesWordPressCheck(): void
    {
        $mockInvalidEmail = 'not-an-email';

        Functions\expect('is_email')->once()->with($mockInvalidEmail)->andReturn(false);

        $validator = Validator::make(['email' => $mockInvalidEmail], ['email' => 'email']);

        $errors = $validator->errors();

        $this->assertSame(['email' => ['email must be a valid email address.']], $errors);
    }

    /**
     * `requiredIf` makes a field required only when the other field has the
     * given value.
     */
    public function testRequiredIfOnlyAppliesWhenOtherFieldMatches(): void
    {
        $rules = ['alternativeEmail' => 'requiredIf:sendToAlternativeEmail,true'];
        $withoutAlternativeEmail = Validator::make(['sendToAlternativeEmail' => false], $rules);
        $withAlternativeEmail = Validator::make(['sendToAlternativeEmail' => true], $rules);

        $this->assertTrue($withoutAlternativeEmail->passes());
        $this->assertTrue($withAlternativeEmail->fails());
    }

    /**
     * The `matches` rule passes only when the field has the same value as the
     * other field.
     */
    public function testMatchesRuleComparesWithOtherField(): void
    {
        $rules = ['passwordConfirmation' => 'matches:password'];
        $samePasswords = ['password' => 'secret', 'passwordConfirmation' => 'secret'];
        $differentPasswords = ['password' => 'secret', 'passwordConfirmation' => 'other'];

        $this->assertTrue(Validator::make($samePasswords, $rules)->passes());
        $this->assertTrue(Validator::make($differentPasswords, $rules)->fails());
    }

    /**
     * When the data is not valid, `validate()` throws a
     * {@see ValidationException} that contains the errors.
     */
    public function testValidateThrowsExceptionWithErrors(): void
    {
        try {
            Validator::validate([], ['name' => 'required']);
            $this->fail('Expected a ValidationException.');
        } catch (ValidationException $exception) {
            $this->assertSame(['name' => ['name is required.']], $exception->errors());
        }
    }

    /**
     * A rule name without a rule class is a developer error. The validator
     * throws an exception and does not skip the rule.
     */
    public function testUnknownRuleThrowsException(): void
    {
        $validator = Validator::make(['name' => 'Wim'], ['name' => 'doesNotExist']);

        $this->expectException(\InvalidArgumentException::class);

        $validator->passes();
    }

    /**
     * Null, a whitespace string and an empty array are empty. False, '0' and
     * 0 are values.
     *
     * @dataProvider emptyValueProvider
     * @param mixed $value The value that the validator checks
     */
    public function testIsEmptyValue($value, bool $expectedEmpty): void
    {
        $isEmpty = Validator::isEmptyValue($value);

        $this->assertSame($expectedEmpty, $isEmpty);
    }

    /**
     * @return array<string, array{mixed, bool}> The value and whether the
     * validator must see it as empty.
     */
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
